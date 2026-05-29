"use client";
import { useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();
  const handleAuth = async () => {
    if (!email || !password) { setMessage("이메일과 비밀번호를 입력해주세요!"); return; }
    setLoading(true);
    setMessage("");
    if (isSignUp) {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) setMessage(error.message);
      else setMessage("가입 완료! 이메일을 확인해주세요.");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMessage("이메일 또는 비밀번호가 틀렸어요.");
      else router.push("/");
    }
    setLoading(false);
  };
  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow p-8 w-full max-w-sm">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">{isSignUp ? "회원가입" : "로그인"}</h1>
        <p className="text-gray-400 text-sm mb-6">인수인계 앱에 오신 것을 환영해요</p>
        <div className="flex flex-col gap-4">
          <input type="email" placeholder="이메일" value={email} onChange={(e) => setEmail(e.target.value)} className="border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
          <input type="password" placeholder="비밀번호" value={password} onChange={(e) => setPassword(e.target.value)} className="border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
          {message && <p className="text-sm text-red-400">{message}</p>}
          <button onClick={handleAuth} disabled={loading} className="bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white font-semibold py-3 rounded-lg transition">{loading ? "처리 중..." : isSignUp ? "가입하기" : "로그인"}</button>
          <button onClick={() => setIsSignUp(!isSignUp)} className="text-sm text-gray-400 hover:text-gray-600 transition">{isSignUp ? "이미 계정이 있어요 → 로그인" : "계정이 없어요 → 회원가입"}</button>
        </div>
      </div>
    </main>
  );
}