import React, { useState, useEffect, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Search,
  MessageSquare,
  Heart,
  User,
  LogOut,
  Plus,
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  Zap,
  MoreHorizontal,
  Mail,
  Lock,
  Globe,
  TrendingUp,
  Users,
  Award,
  CheckCircle2,
  BarChart3,
  Cpu,
  Layers
} from 'lucide-react';
import { authApi, postsApi, aiApi, commentsApi } from './api';

// --- Types ---
type Page = 'home' | 'board' | 'login' | 'signup' | 'post-detail' | 'write' | 'find-password' | 'about' | 'services';

interface Post {
  id: number;
  title: string;
  author: string;
  content: string;
  category: string;
  date: string;
  likes: number;
  comments: Comment[];
  isLiked?: boolean;
}

interface Comment {
  id: number;
  author: string;
  content: string;
  date: string;
}

// --- Mock Data ---
// --- Mock Data Removed ---

// --- AI Initialization Removed (Backend handles it) ---

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {
    postsApi.list('All')
      .then(res => {
        // Map backend response to frontend Post type
        // Backend author is object, Frontend expects string
        const mappedPosts = res.data.map((p: any) => ({
          ...p,
          author: p.author ? p.author.name : 'Unknown',
          date: new Date(p.createdAt).toLocaleDateString(), // Map createdAt to date
          comments: p.comments || []
        }));
        setPosts(mappedPosts);
      })
      .catch(console.error);
  }, []);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);

  // --- Auth Handlers ---
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const formData = new FormData(e.target as HTMLFormElement);
      const email = formData.get('email');
      const password = formData.get('password');

      const res = await authApi.login({ email, password });
      localStorage.setItem('token', res.data.token);
      setIsLoggedIn(true);
      setCurrentPage('home');
    } catch (err) {
      alert('Login Failed: Check your credentials');
      console.error(err);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const formData = new FormData(e.target as HTMLFormElement);
      const name = formData.get('name');
      const email = formData.get('email');
      const password = formData.get('password');

      const res = await authApi.signup({ name, email, password });
      localStorage.setItem('token', res.data.token);
      setIsLoggedIn(true);
      setCurrentPage('home');
    } catch (err) {
      alert('Signup Failed');
      console.error(err);
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentPage('home');
  };

  // --- Post Handlers ---
  const handleLike = (postId: number) => {
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        const isLiked = !p.isLiked;
        return { ...p, likes: isLiked ? p.likes + 1 : p.likes - 1, isLiked };
      }
      return p;
    }));
    if (selectedPost?.id === postId) {
      setSelectedPost(prev => prev ? { ...prev, isLiked: !prev.isLiked, likes: !prev.isLiked ? prev.likes + 1 : prev.likes - 1 } : null);
    }
  };

  const getAiSummary = async (content: string) => {
    setIsSummarizing(true);
    try {
      const res = await aiApi.summarize(content);
      setAiSummary(res.data.summary);
    } catch (error) {
      console.error(error);
      setAiSummary("요약 생성에 실패했습니다.");
    } finally {
      setIsSummarizing(false);
    }
  };

  // --- Navigation Component ---
  const Navbar = () => (
    <nav className="fixed top-0 w-full z-50 glass-nav border-b border-slate-100 px-6 py-4 flex justify-between items-center">
      <div className="flex items-center gap-10">
        <h1
          className="text-2xl font-bold tracking-tighter cursor-pointer flex items-center gap-2"
          onClick={() => setCurrentPage('home')}
        >
          <div className="w-8 h-8 bg-black rounded-full flex items-center justify-center">
            <div className="w-4 h-4 bg-white rounded-sm rotate-45" />
          </div>
          TITAN
        </h1>
        <div className="hidden md:flex gap-8 text-sm font-medium text-slate-600">
          <button onClick={() => setCurrentPage('board')} className="hover:text-black transition-colors">커뮤니티 인사이트</button>
          <button onClick={() => setCurrentPage('services')} className="hover:text-black transition-colors">서비스</button>
          <button onClick={() => setCurrentPage('about')} className="hover:text-black transition-colors">회사소개</button>
        </div>
      </div>
      <div className="flex items-center gap-4">
        {isLoggedIn ? (
          <div className="flex items-center gap-4">
            <button onClick={() => setCurrentPage('write')} className="text-sm font-semibold flex items-center gap-2 px-4 py-2 bg-black text-white rounded-full titan-button">
              <Plus size={16} /> 커뮤니티 인사이트 작성
            </button>
            <button onClick={handleLogout} className="text-slate-500 hover:text-black transition-colors"><LogOut size={20} /></button>
          </div>
        ) : (
          <>
            <button onClick={() => setCurrentPage('login')} className="text-sm font-semibold hover:underline">로그인</button>
            <button onClick={() => setCurrentPage('signup')} className="text-sm font-semibold px-6 py-2 bg-black text-white rounded-full titan-button">타이탄 가입하기</button>
          </>
        )}
      </div>
    </nav>
  );

  // --- Page Content ---
  const LandingPage = () => (
    <div className="pt-32 px-6 max-w-7xl mx-auto grid md:grid-cols-2 gap-20 items-center">
      <div>
        <div className="inline-flex items-center gap-2 bg-amber-50 text-amber-700 text-[10px] font-bold px-2 py-1 rounded-sm mb-6 uppercase tracking-wider">
          <Zap size={10} fill="currentColor" /> NEW
          <span className="text-slate-600 ml-1">현대 전문가를 위한 비즈니스 인텔리전스</span>
        </div>
        <h2 className="text-6xl font-bold leading-[1.1] tracking-tight mb-8">
          타이탄 커뮤니티 <br />
          <span className="text-slate-400 text-4xl md:text-5xl block mt-2 font-semibold">커뮤니케이션의 진화</span>
        </h2>
        <div className="flex items-center gap-6 mb-16">
          <button onClick={() => setCurrentPage('signup')} className="px-8 py-4 bg-black text-white rounded-full text-sm font-bold flex items-center gap-2 titan-button">
            지금 시작하기 <ChevronRight size={16} />
          </button>
          <button onClick={() => setCurrentPage('board')} className="text-sm font-bold flex items-center gap-2 group">
            커뮤니티 둘러보기 <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-slate-200 transition-colors"><ChevronRight size={14} /></div>
          </button>
        </div>
        <div className="border-t border-slate-100 pt-8 max-w-sm">
          <p className="text-slate-500 text-sm leading-relaxed">
            가속화의 시대를 위해 구축된 현대적인 자산 어드바이저. 200,000명 이상의 전문가가 신뢰합니다.
          </p>
        </div>
      </div>
      <div className="relative">
        <div className="aspect-[4/5] bg-slate-50 rounded-2xl overflow-hidden shadow-2xl">
          <img
            src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=1000"
            alt="Business"
            className="w-full h-full object-cover mix-blend-multiply opacity-80"
          />
        </div>
        <div className="absolute -bottom-10 -left-10 bg-white p-8 rounded-xl shadow-xl border border-slate-100 max-w-[280px]">
          <div className="text-4xl font-bold mb-1">$1.1B</div>
          <div className="text-xs text-slate-400 uppercase font-bold tracking-widest">누적 관리 자산</div>
        </div>
      </div>
    </div>
  );

  const AboutPage = () => (
    <div className="pt-32 px-6 max-w-5xl mx-auto pb-20">
      <div className="mb-20">
        <h2 className="text-5xl font-bold tracking-tight mb-6">전문 지식의 공유,<br />성공의 지름길.</h2>
        <p className="text-xl text-slate-500 max-w-2xl leading-relaxed">
          타이탄은 단순한 게시판을 넘어, 비즈니스 리더들이 실시간 데이터를 바탕으로 인사이트를 교환하고 함께 성장하는 지능형 커뮤니티입니다.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 mb-24">
        {[
          { icon: <Users size={24} />, label: "활성 전문가", value: "200,000+" },
          { icon: <TrendingUp size={24} />, label: "일일 커뮤니티 인사이트", value: "5,000+" },
          { icon: <Award size={24} />, label: "신뢰도 지수", value: "99.8%" },
        ].map((stat, i) => (
          <div key={i} className="p-8 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="text-black mb-4">{stat.icon}</div>
            <div className="text-3xl font-bold mb-1">{stat.value}</div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-16 items-center mb-24">
        <div className="aspect-video bg-slate-100 rounded-2xl overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=1000"
            alt="Team work"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="space-y-6">
          <h3 className="text-3xl font-bold">활발하게 진행되는 비즈니스 인텔리전스</h3>
          <p className="text-slate-500 leading-relaxed">
            타이탄의 커뮤니티는 매 순간 살아 움직입니다. AI 기술을 접목한 정교한 분석 요약 기능과 전문가들의 날카로운 비평이 결합되어, 불확실한 시장 상황 속에서도 명확한 이정표를 제시합니다.
          </p>
          <ul className="space-y-3">
            {['실시간 시장 트렌드 분석', '분야별 전문가 피어 리뷰', 'AI 기반 게시물 핵심 요약'].map((item, i) => (
              <li key={i} className="flex items-center gap-3 text-sm font-bold">
                <div className="w-1.5 h-1.5 bg-black rounded-full" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="text-center bg-black text-white p-16 rounded-3xl">
        <h3 className="text-3xl font-bold mb-6">당신의 통찰력을 가치로 바꾸세요</h3>
        <p className="text-slate-400 mb-10 max-w-lg mx-auto">
          지금 바로 타이탄에 합류하여 수천 명의 전문가와 함께 비즈니스 미래를 설계하십시오.
        </p>
        <button
          onClick={() => setCurrentPage('signup')}
          className="px-8 py-4 bg-white text-black rounded-full text-sm font-bold titan-button"
        >
          무료로 시작하기
        </button>
      </div>
    </div>
  );

  const ServicesPage = () => {
    const plans = [
      {
        name: "Standard",
        price: "무료",
        desc: "커뮤니티의 핵심 가치를 경험하려는 개인 전문가",
        features: ["커뮤니티 인사이트 열람", "AI 요약 기능 (일일 3회)", "기본 시장 데이터 알림", "게시물 작성 및 추천"],
        button: "지금 가입하기",
        featured: false
      },
      {
        name: "Professional",
        price: "₩39,000 /월",
        desc: "심도 있는 분석과 무제한 인사이트가 필요한 리더",
        features: ["무제한 AI 인사이트 요약", "독점 전문가 전용 리포트", "실시간 자산 변동성 알림", "우선 순위 고객 지원", "커뮤니티 인사이트 광고 제거"],
        button: "프로 무료 체험",
        featured: true
      },
      {
        name: "Enterprise",
        price: "별도 문의",
        desc: "팀 단위의 협업과 고급 데이터 연동이 필요한 기업",
        features: ["전담 어카운트 매니저 배정", "API 데이터 연동 지원", "팀 멤버십 및 권한 관리", "커스텀 분석 대시보드", "프라이빗 팀 보드 생성"],
        button: "영업팀 문의하기",
        featured: false
      }
    ];

    return (
      <div className="pt-32 px-6 max-w-6xl mx-auto pb-20">
        <div className="text-center mb-20">
          <h2 className="text-5xl font-bold tracking-tight mb-6">성장을 가속화하는<br />타이탄의 솔루션</h2>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">
            당신의 비즈니스 규모와 필요에 맞는 유연한 구독 모델을 선택하십시오. <br />
            모든 플랜에는 타이탄만의 독보적인 AI 기술이 녹아있습니다.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan, i) => (
            <div
              key={i}
              className={`relative p-10 rounded-3xl border ${plan.featured ? 'border-black bg-white shadow-2xl scale-105 z-10' : 'border-slate-100 bg-slate-50'} flex flex-col`}
            >
              {plan.featured && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-black text-white text-[10px] font-bold rounded-full uppercase tracking-widest">
                  가장 인기 있는 선택
                </div>
              )}
              <div className="mb-8">
                <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  {plan.price !== "무료" && plan.price !== "별도 문의" && <span className="text-slate-400 text-sm font-medium"></span>}
                </div>
                <p className="text-sm text-slate-500 leading-relaxed min-h-[40px]">{plan.desc}</p>
              </div>

              <div className="flex-1 space-y-4 mb-10">
                {plan.features.map((feature, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <CheckCircle2 size={18} className={plan.featured ? "text-black" : "text-slate-300"} />
                    <span className="text-sm font-medium text-slate-700">{feature}</span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setCurrentPage('signup')}
                className={`w-full py-4 rounded-full text-sm font-bold titan-button ${plan.featured ? 'bg-black text-white' : 'bg-white border border-slate-200 text-black hover:border-black'}`}
              >
                {plan.button}
              </button>
            </div>
          ))}
        </div>

        <div className="mt-32 grid md:grid-cols-2 gap-12 items-center bg-slate-50 p-12 rounded-3xl border border-slate-100">
          <div>
            <h4 className="text-2xl font-bold mb-4">왜 타이탄 서비스인가요?</h4>
            <div className="space-y-8 mt-10">
              <div className="flex gap-4">
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-black shrink-0">
                  <BarChart3 size={24} />
                </div>
                <div>
                  <h5 className="font-bold mb-1">고도화된 데이터 시각화</h5>
                  <p className="text-xs text-slate-500 leading-relaxed">복잡한 시장 지표를 한눈에 파악할 수 있는 직관적인 대시보드를 제공합니다.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-black shrink-0">
                  <Cpu size={24} />
                </div>
                <div>
                  <h5 className="font-bold mb-1">독자적인 AI 엔진</h5>
                  <p className="text-xs text-slate-500 leading-relaxed">방대한 양의 게시물 중 당신의 사업 분야에 가장 중요한 핵심 정보만 추출합니다.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-black shrink-0">
                  <Layers size={24} />
                </div>
                <div>
                  <h5 className="font-bold mb-1">강력한 보안 및 개인정보</h5>
                  <p className="text-xs text-slate-500 leading-relaxed">금융권 수준의 암호화와 엄격한 보안 프로토콜로 기업 정보를 안전하게 보호합니다.</p>
                </div>
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="aspect-square bg-white rounded-2xl shadow-inner border border-slate-100 p-8 flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center mb-6">
                <Zap size={40} className="text-white fill-white" />
              </div>
              <h5 className="text-xl font-bold mb-2">프리미엄 서비스 시작</h5>
              <p className="text-sm text-slate-400 mb-8 max-w-[200px]">첫 14일간 모든 기능을 무료로 체험해 보세요.</p>
              <button
                onClick={() => setCurrentPage('signup')}
                className="px-8 py-3 bg-black text-white rounded-full text-xs font-bold titan-button"
              >
                지금 무료 체험 시작
              </button>
            </div>
            <div className="absolute -top-6 -right-6 w-32 h-32 bg-orange-100/50 rounded-full blur-3xl" />
            <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-blue-100/50 rounded-full blur-3xl" />
          </div>
        </div>
      </div>
    );
  };

  const BoardPage = () => (
    <div className="pt-32 px-6 max-w-5xl mx-auto pb-20">
      <div className="flex justify-between items-end mb-12">
        <div>
          <h2 className="text-4xl font-bold tracking-tight mb-2">커뮤니티 인사이트</h2>
          <p className="text-slate-500">분석 보고서, 전략, 업계 트렌드를 공유하세요.</p>
        </div>
        <div className="flex items-center gap-2 border-b border-slate-200 pb-2 w-64 bg-transparent">
          <Search size={18} className="text-orange-600" />
          <input type="text" placeholder="커뮤니티 인사이트 검색..." className="text-sm outline-none w-full bg-transparent" />
        </div>
      </div>

      <div className="space-y-4">
        {posts.map(post => (
          <div
            key={post.id}
            className="group p-8 border border-slate-100 rounded-2xl hover:border-black transition-all cursor-pointer bg-white"
            onClick={() => {
              setSelectedPost(post);
              setAiSummary(null);
              setCurrentPage('post-detail');
            }}
          >
            <div className="flex justify-between items-start mb-4">
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-2 py-1 bg-slate-50 rounded">
                {post.category}
              </span>
              <span className="text-xs text-slate-400 font-medium">{post.date}</span>
            </div>
            <h3 className="text-2xl font-bold mb-4 group-hover:underline underline-offset-4 decoration-1">
              {post.title}
            </h3>
            <p className="text-slate-500 line-clamp-2 text-sm leading-relaxed mb-6">
              {post.content}
            </p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <Heart size={14} className={post.isLiked ? "fill-red-500 text-red-500" : "text-slate-400"} />
                  {post.likes}
                </div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400">
                  <MessageSquare size={14} />
                  {post.comments.length}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center text-[10px] font-bold">
                  {post.author[0]}
                </div>
                <span className="text-xs font-bold text-slate-900">{post.author}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const PostDetailPage = () => {
    if (!selectedPost) return null;
    return (
      <div className="pt-32 px-6 max-w-4xl mx-auto pb-20">
        <button
          onClick={() => setCurrentPage('board')}
          className="flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-black mb-10 transition-colors"
        >
          <ArrowLeft size={16} /> 목록으로 돌아가기
        </button>

        <header className="mb-12">
          <div className="flex items-center gap-4 mb-6">
            <span className="text-[10px] font-bold uppercase tracking-widest px-3 py-1 bg-black text-white rounded-full">
              {selectedPost.category}
            </span>
            <span className="text-sm text-slate-400 font-medium">{selectedPost.date}</span>
          </div>
          <h2 className="text-5xl font-bold tracking-tight mb-8 leading-tight">{selectedPost.title}</h2>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-900 rounded-full flex items-center justify-center text-white font-bold">
              {selectedPost.author[0]}
            </div>
            <div>
              <div className="text-sm font-bold">{selectedPost.author}</div>
              <div className="text-xs text-slate-500">시니어 금융 분석가</div>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-[1fr_240px] gap-12">
          <div className="prose prose-slate max-w-none">
            <p className="text-lg leading-relaxed text-slate-700 whitespace-pre-wrap">
              {selectedPost.content}
            </p>

            <div className="mt-16 pt-8 border-t border-slate-100">
              <h4 className="font-bold mb-6 flex items-center gap-2">
                댓글 <span className="text-slate-300">{selectedPost.comments.length}</span>
              </h4>
              <div className="space-y-6">
                {selectedPost.comments.length === 0 ? (
                  <p className="text-sm text-slate-400 italic">아직 댓글이 없습니다. 첫 번째 분석을 공유해보세요.</p>
                ) : (
                  selectedPost.comments.map(c => (
                    <div key={c.id} className="bg-slate-50 p-6 rounded-xl">
                      <div className="flex justify-between mb-2">
                        <span className="font-bold text-xs">{c.author}</span>
                        <span className="text-[10px] text-slate-400 font-bold">{c.date}</span>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed">{c.content}</p>
                    </div>
                  ))
                )}
                {isLoggedIn && (
                  <div className="mt-8">
                    <textarea
                      placeholder="당신의 의견을 작성해 주세요..."
                      className="w-full p-4 border border-slate-200 rounded-xl text-sm outline-none focus:border-black transition-colors"
                      rows={3}
                    />
                    <button className="mt-2 px-6 py-2 bg-black text-white text-xs font-bold rounded-full titan-button">댓글 등록</button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <h5 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                <Zap size={10} fill="currentColor" className="text-slate-400" />
                AI 인사이트 요약
              </h5>
              {!aiSummary ? (
                <button
                  onClick={() => getAiSummary(selectedPost.content)}
                  disabled={isSummarizing}
                  className="w-full py-3 bg-white border border-slate-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2 hover:border-black transition-colors disabled:opacity-50"
                >
                  {isSummarizing ? '분석 중...' : 'AI 요약 생성하기'}
                </button>
              ) : (
                <div className="text-xs text-slate-600 leading-relaxed space-y-2 whitespace-pre-wrap">
                  {aiSummary}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <button
                onClick={() => handleLike(selectedPost.id)}
                className={`flex items-center justify-center gap-2 py-3 rounded-full text-xs font-bold transition-all border ${selectedPost.isLiked ? 'bg-red-50 border-red-100 text-red-600' : 'bg-white border-slate-100 hover:border-black'}`}
              >
                <Heart size={14} className={selectedPost.isLiked ? "fill-red-500" : ""} />
                {selectedPost.likes} 추천
              </button>
              <button className="flex items-center justify-center gap-2 py-3 bg-white border border-slate-100 rounded-full text-xs font-bold hover:border-black transition-all">
                <Globe size={14} /> 커뮤니티 인사이트 공유
              </button>
            </div>
          </aside>
        </div>
      </div>
    );
  };

  const LoginPage = () => (
    <div className="pt-40 px-6 max-w-sm mx-auto">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold tracking-tight mb-2">다시 오신 것을 환영합니다</h2>
        <p className="text-sm text-slate-500">전문가용 대시보드에 접속하세요.</p>
      </div>
      <form onSubmit={handleLogin} className="space-y-4">
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">비즈니스 이메일</label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
            <input
              type="email"
              name="email"
              required
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm focus:bg-white focus:border-black outline-none transition-all"
              placeholder="name@company.com"
            />
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">비밀번호</label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
            <input
              type="password"
              name="password"
              required
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm focus:bg-white focus:border-black outline-none transition-all"
              placeholder="••••••••"
            />
          </div>
        </div>
        <button
          type="button"
          onClick={() => setCurrentPage('find-password')}
          className="text-xs font-bold text-slate-400 hover:text-black block ml-auto"
        >
          비밀번호를 잊으셨나요?
        </button>
        <button type="submit" className="w-full py-4 bg-black text-white rounded-full text-sm font-bold titan-button mt-4">
          타이탄 로그인
        </button>
      </form>

      <div className="mt-8 pt-8 border-t border-slate-100">
        <p className="text-center text-[10px] font-bold text-slate-300 uppercase tracking-widest mb-4">또는 다음으로 계속하기</p>
        <div className="grid grid-cols-2 gap-3">
          <button className="flex items-center justify-center gap-2 py-3 border border-slate-100 rounded-full text-xs font-bold hover:bg-slate-50 transition-all">
            <img src="https://www.google.com/favicon.ico" className="w-3 h-3" alt="Google" /> Google
          </button>
          <button className="flex items-center justify-center gap-2 py-3 border border-slate-100 rounded-full text-xs font-bold hover:bg-[#FEE500] transition-all">
            <div className="w-3 h-3 bg-black rounded-full" /> 카카오
          </button>
        </div>
      </div>

      <p className="text-center mt-8 text-sm text-slate-500">
        아직 회원이 아니신가요? <button onClick={() => setCurrentPage('signup')} className="font-bold text-black underline underline-offset-4">지금 가입하기</button>
      </p>
    </div>
  );

  const SignupPage = () => (
    <div className="pt-40 px-6 max-w-sm mx-auto">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold tracking-tight mb-2">계정 생성</h2>
        <p className="text-sm text-slate-500">20만 명 이상의 비즈니스 리더와 함께하세요.</p>
      </div>
      <form onSubmit={handleLogin} className="space-y-4">
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">성함</label>
          <input
            type="text"
            name="name"
            required
            className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm focus:bg-white focus:border-black outline-none transition-all"
            placeholder="홍길동"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">이메일</label>
          <input
            type="email"
            name="email"
            required
            className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm focus:bg-white focus:border-black outline-none transition-all"
            placeholder="name@company.com"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">비밀번호</label>
          <input
            type="password"
            name="password"
            required
            className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm focus:bg-white focus:border-black outline-none transition-all"
            placeholder="최소 8자 이상"
          />
        </div>
        <div className="flex items-start gap-2 mt-4">
          <input type="checkbox" required className="mt-1" id="terms" />
          <label htmlFor="terms" className="text-[10px] text-slate-400 font-bold leading-tight uppercase tracking-wider">
            본인은 서비스 이용약관 및 타이탄 개인정보 처리방침에 동의합니다.
          </label>
        </div>
        <button type="submit" className="w-full py-4 bg-black text-white rounded-full text-sm font-bold titan-button mt-4">
          여정 시작하기
        </button>
      </form>
    </div>
  );

  const WritePage = () => (
    <div className="pt-32 px-6 max-w-3xl mx-auto pb-20">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold">새 커뮤니티 인사이트 작성</h2>
        <button
          onClick={() => setCurrentPage('board')}
          className="text-xs font-bold text-slate-400 hover:text-black"
        >취소</button>
      </div>
      <div className="space-y-6">
        <div className="flex gap-4">
          <select className="px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold outline-none focus:border-black">
            <option>인사이트</option>
            <option>보고서</option>
            <option>전략</option>
          </select>
          <input
            type="text"
            placeholder="분석의 제목을 입력하세요"
            className="flex-1 px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-lg font-bold outline-none focus:bg-white focus:border-black"
          />
        </div>
        <textarea
          placeholder="시장, 특정 자산 또는 비즈니스 트렌드에 대한 당신의 관점을 공유해 주세요..."
          className="w-full h-[400px] p-8 bg-slate-50 border border-slate-100 rounded-2xl text-lg outline-none focus:bg-white focus:border-black transition-all resize-none leading-relaxed"
        />
        <div className="flex justify-between items-center pt-6 border-t border-slate-100">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
            <ShieldCheck size={14} /> 게시된 콘텐츠는 타이탄 커뮤니티 기준에 의해 보호됩니다.
          </div>
          <button
            onClick={() => setCurrentPage('board')}
            className="px-10 py-4 bg-black text-white rounded-full text-sm font-bold titan-button"
          >
            커뮤니티 인사이트 게시
          </button>
        </div>
      </div>
    </div>
  );

  const FindPasswordPage = () => (
    <div className="pt-40 px-6 max-w-sm mx-auto text-center">
      <div className="mb-10">
        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-400">
          <Lock size={32} />
        </div>
        <h2 className="text-3xl font-bold tracking-tight mb-2">비밀번호 재설정</h2>
        <p className="text-sm text-slate-500">이메일 주소를 입력하시면 안내 메일을 보내드립니다.</p>
      </div>
      <div className="space-y-4">
        <input
          type="email"
          placeholder="name@company.com"
          className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm outline-none focus:border-black"
        />
        <button className="w-full py-4 bg-black text-white rounded-full text-sm font-bold titan-button">재설정 링크 받기</button>
        <button onClick={() => setCurrentPage('login')} className="text-xs font-bold text-slate-400 hover:text-black uppercase tracking-widest mt-4">로그인으로 돌아가기</button>
      </div>
    </div>
  );

  const footerMenu = [
    {
      title: '제공 서비스',
      items: [
        { text: '서비스 플랜', action: () => setCurrentPage('services') }
      ]
    },
    {
      title: '회사소개',
      items: [
        { text: '팀 소개', action: () => setCurrentPage('about') },
        { text: '블로그', action: () => setCurrentPage('home') }
      ]
    },
    {
      title: '교육자료',
      items: [
        { text: '리소스 센터', action: () => { } },
        { text: '비즈니스 가이드', action: () => { } }
      ]
    },
    {
      title: '법무정보',
      items: [
        { text: '개인정보처리방침', action: () => { } },
        { text: '이용약관', action: () => { } }
      ]
    }
  ];

  return (
    <div className="min-h-screen selection:bg-black selection:text-white">
      <Navbar />
      <main>
        {currentPage === 'home' && <LandingPage />}
        {currentPage === 'board' && <BoardPage />}
        {currentPage === 'login' && <LoginPage />}
        {currentPage === 'signup' && <SignupPage />}
        {currentPage === 'post-detail' && <PostDetailPage />}
        {currentPage === 'write' && <WritePage />}
        {currentPage === 'find-password' && <FindPasswordPage />}
        {currentPage === 'about' && <AboutPage />}
        {currentPage === 'services' && <ServicesPage />}
      </main>

      <footer className="mt-40 border-t border-slate-100 py-20 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start gap-20">
          <div>
            <h1 className="text-xl font-bold tracking-tighter mb-4 flex items-center gap-2">
              <div className="w-6 h-6 bg-black rounded-full flex items-center justify-center">
                <div className="w-3 h-3 bg-white rounded-sm rotate-45" />
              </div>
              TITAN
            </h1>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-10">전문가를 위한 비즈니스 인텔리전스</p>
            <div className="flex gap-6 text-xs font-bold text-slate-400">
              <button className="hover:text-black">트위터</button>
              <button className="hover:text-black">링크드인</button>
              <button className="hover:text-black">인스타그램</button>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-20">
            {footerMenu.map((section) => (
              <div key={section.title}>
                <h6 className="text-[10px] font-bold text-black uppercase tracking-widest mb-6">{section.title}</h6>
                <ul className="space-y-4 text-xs font-bold text-slate-400">
                  {section.items.map((item) => (
                    <li
                      key={item.text}
                      className="hover:text-black cursor-pointer"
                      onClick={item.action}
                    >
                      {item.text}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-20 pt-8 border-t border-slate-50 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">© 2024 Titan Global Capital Management Inc.</p>
          <div className="flex items-center gap-4">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">모든 시스템 정상 작동 중</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(<App />);