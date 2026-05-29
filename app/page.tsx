"use client";
import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
type Handover = { id: number; author: string; task: string; note: string; created_at: string; team_code: string; };
export default function Home() {
  const [author, setAuthor] = useState("");
  const [task, setTask] = useState("");
  const [note, setNote] = useState("");
  const [teamCode, setTeamCode] = useState("");
  const [inputTeamCode, setInputTeamCode] = useState("");
  const [list, setList] = useState<Handover[]>([]);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [teamSet, setTeamSet] = useState(false);
  const router = useRouter();
  useEffect(() => {
    const checkUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) { router.push("/login"); }
      else { setUser(data.user); }
    };
    checkUser();
  }, []);
  const fetchHandovers = async (code: string) => {
    const { data } = await supabase.from("handovers").select("*").eq("team_code", code).order("created_at", { ascending: false });
    if (data) setList(data);
  };
  const handleTeamCode = () => {
    if (!inputTeamCode) { alert("팀 코드를 입력해주세요!"); return; }
    setTeamCode(inputTeamCode);
    setTeamSet(true);
    fetchHandovers(inputTeamCode);
  };
  const handleSubmit = async () => {
    if (!author || !task) { alert("작성자와 작업 내용은 필수예요!"); return; }
    setLoading(true);
    await supabase.from("handovers").insert([{ author, task, note: note || "없음", team_code: teamCode }]);
    setAuthor(""); setTask(""); setNote("");
    await fetchHandovers(teamCode);
    setLoading(false);
  };
  const handleDelete = async (id: number) => {
    if (!confirm("정말 삭제할까요?")) return;
    await supabase.from("handovers").delete().eq("id", id);
    await fetchHandovers(teamCode);
  };
  const handleLogout = async () => { await supabase.auth.signOut(); router.push("/login"); };
  if (!user) return null;
  if (!teamSet) return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow p-8 w-full max-w-sm">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">📋 팀 코드 입력</h1>
        <p className="text-gray-400 text-sm mb-6">같은 팀원과 공유하는 코드를 입력하세요</p>
        <div className="flex flex-col gap-4">
          <input type="text" placeholder="예: A팀, 1라인, factory01" value={inputTeamCode} onChange={(e) => setInputTeamCode(e.target.value)} className="border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
          <button onClick={handleTeamCode} className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 rounded-lg transition">입장하기</button>
        </div>
      </div>
    </main>
  );
  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-2">
          <h1 className="text-3xl font-bold text-gray-800">📋 인수인계 앱</h1>
          <button onClick={handleLogout} className="text-sm text-gray-400 hover:text-red-400 transition">로그아웃</button>
        </div>
        <p className="text-gray-500 mb-8">팀 코드: <span className="font-semibold text-blue-500">{teamCode}</span> · {user.email}</p>
        <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">새 인수인계 작성</h2>
          <div className="flex flex-col gap-4">
            <input type="text" placeholder="작성자 이름" value={author} onChange={(e) => setAuthor(e.target.value)} className="border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
            <input type="text" placeholder="작업 내용 (예: 3호기 정기점검 완료)" value={task} onChange={(e) => setTask(e.target.value)} className="border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
            <textarea placeholder="특이사항 (선택)" rows={3} value={note} onChange={(e) => setNote(e.target.value)} className="border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none" />
            <button onClick={handleSubmit} disabled={loading} className="bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white font-semibold py-3 rounded-lg transition">{loading ? "저장 중..." : "등록하기"}</button>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">최근 인수인계</h2>
          <div className="flex flex-col gap-3">
            {list.length === 0 && <p className="text-sm text-gray-400 text-center py-4">아직 인수인계가 없어요</p>}
            {list.map((item) => (
              <div key={item.id} className="border border-gray-100 rounded-xl p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-gray-800">{item.author}</span>
                  <span className="text-xs text-gray-400">{new Date(item.created_at).toLocaleString("ko-KR")}</span>
                </div>
                <p className="text-sm text-gray-600 mb-2">{item.task}</p>
                <p className="text-xs text-gray-400 mb-3">특이사항: {item.note}</p>
                <button onClick={() => handleDelete(item.id)} className="text-xs bg-red-50 text-red-400 hover:bg-red-100 px-3 py-1 rounded-lg transition">🗑 삭제</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}