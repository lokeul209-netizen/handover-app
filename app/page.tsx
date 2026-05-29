"use client";

import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type Handover = {
  id: number;
  author: string;
  task: string;
  note: string;
  created_at: string;
};

export default function Home() {
  const [author, setAuthor] = useState("");
  const [task, setTask] = useState("");
  const [note, setNote] = useState("");
  const [list, setList] = useState<Handover[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchHandovers = async () => {
    const { data } = await supabase
      .from("handovers")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setList(data);
  };

  useEffect(() => {
    fetchHandovers();
  }, []);

  const handleSubmit = async () => {
    if (!author || !task) {
      alert("작성자와 작업 내용은 필수예요!");
      return;
    }
    setLoading(true);
    await supabase.from("handovers").insert([
      { author, task, note: note || "없음" },
    ]);
    setAuthor("");
    setTask("");
    setNote("");
    await fetchHandovers();
    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">📋 인수인계 앱</h1>
        <p className="text-gray-500 mb-8">현장 인수인계를 간편하게 기록하세요</p>

        <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">새 인수인계 작성</h2>
          <div className="flex flex-col gap-4">
            <input
              type="text"
              placeholder="작성자 이름"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <input
              type="text"
              placeholder="작업 내용 (예: 3호기 정기점검 완료)"
              value={task}
              onChange={(e) => setTask(e.target.value)}
              className="border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <textarea
              placeholder="특이사항 (선택)"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
            />
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white font-semibold py-3 rounded-lg transition"
            >
              {loading ? "저장 중..." : "등록하기"}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">최근 인수인계</h2>
          <div className="flex flex-col gap-3">
            {list.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-4">아직 인수인계가 없어요</p>
            )}
            {list.map((item) => (
              <div key={item.id} className="border border-gray-100 rounded-xl p-4">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-medium text-gray-800">{item.author}</span>
                  <span className="text-xs text-gray-400">
                    {new Date(item.created_at).toLocaleString("ko-KR")}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{item.task}</p>
                <p className="text-xs text-gray-400 mt-1">특이사항: {item.note}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}