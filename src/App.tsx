import { useEffect, useState, type JSX } from "react";
// @ts-ignore
import "./index.css";
import { BrowserRouter, Routes, Route, Link, Navigate, useNavigate, useParams } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import UserPage from "./pages/UserPage";
import AdminPage from "./pages/AdminPage";
import { me as apiMe, logout as apiLogout, getToken, setToken } from "./lib/clientAuth";
import AddPost from "./pages/AddPost";
import PostPage from "./pages/PostPage";
import PostsPage from "./pages/PostsPage";

function RequireAuth({ user, children }: { user: any | null | undefined; children: JSX.Element }) {
  if (user === undefined) return <div>Checking authentication…</div>;
  if (user === null) return <Navigate to="/login" replace />;
  return children;
}

function RequireAdmin({ user, children }: { user: any | null | undefined; children: JSX.Element }) {
  if (user === undefined) return <div>Checking authentication…</div>;
  if (user === null) return <Navigate to="/login" replace />;
  if (!user?.is_admin) return <div className="max-w-md mx-auto p-4 text-destructive">Not authorized. Admins only.</div>;
  return children;
}

function Home() {
  return (
    <div>
      <h1>Pagrindinis</h1>
      <p>Sveiki atvyke į pagrindinį puslapį!</p>
    </div>
  );
}

// Wrapper that pulls :id from the URL and passes it to PostPage
function PostPageWrapper({ user }: { user: any }) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  return (
    <PostPage
      postId={Number(id)}
      currentUser={user}
      onBack={() => navigate("/posts")}
    />
  );
}

export function App() {
  const [user, setUser] = useState<any | null | undefined>(undefined);

  useEffect(() => {
    (async () => {
      const token = getToken();
      if (!token) { setUser(null); return; }
      try {
        const res = await apiMe();
        if (res.ok) setUser(res.data?.user ?? null);
        else { setUser(null); localStorage.removeItem("token"); }
      } catch (e) {
        setUser(null);
      }
    })();
  }, []);

  return (
    <BrowserRouter>
      <AppInner user={user} setUser={setUser} />
    </BrowserRouter>
  );
}

function AppInner({ user, setUser }: { user: any | null | undefined; setUser: (u: any) => void }) {
  const navigate = useNavigate();

  const handleAuth = (userData: any, token: string) => {
    try { setToken(token); } catch (e) {}
    setUser(userData);
    navigate("/user");
  };

  const handleLogout = () => {
    try { apiLogout(); localStorage.removeItem("token"); } catch (e) {}
    setUser(null);
    navigate("/");
  };

  return (
    <div className="p-4">
      <nav className="mb-3 flex flex-wrap items-center gap-2 text-sm">
        <Link to="/" className="text-primary hover:underline">Pagrindinis</Link>
        {user === null && (
          <>
            <span className="text-muted-foreground">|</span>
            <Link to="/register" className="text-primary hover:underline">Registruotis</Link>
            <span className="text-muted-foreground">|</span>
            <Link to="/login" className="text-primary hover:underline">Prisijungti</Link>
          </>
        )}
        <span className="text-muted-foreground">|</span>
        <Link to="/user" className="hover:underline">Vartotojas</Link>
        <span className="text-muted-foreground">|</span>
        <Link to="/admin" className="hover:underline">Administratorius</Link>
        <span className="text-muted-foreground">|</span>
        <Link to="/addPost" className="hover:underline">Pridėti</Link>
        <span className="text-muted-foreground">|</span>
        <Link to="/posts" className="hover:underline">Dienos Pietūs</Link>
        {user && (
          <span className="ml-3 flex items-center gap-2 text-sm">
            <span>Prisijungta kaip <strong>{user.username}</strong></span>
            <button onClick={handleLogout} className="ml-2 px-2 py-1 rounded bg-gray-200 hover:bg-gray-300 text-sm">Atsijungti</button>
          </span>
        )}
      </nav>

      <hr />

      <div className="mt-3">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={user ? <Navigate to="/user" replace /> : <Register onAuth={handleAuth} />} />
          <Route path="/login" element={user ? <Navigate to="/user" replace /> : <Login onAuth={handleAuth} />} />
          <Route path="/posts/:id" element={<PostPageWrapper user={user} />} />
          <Route path="/posts" element={
            <PostsPage
              onNewPost={() => navigate("/addPost")}
              onPostClick={(id: number) => navigate(`/posts/${id}`)}
            />
          } />

          <Route path="/addPost" element={
            <RequireAuth user={user}>
              <RequireAdmin user={user}>
                <AddPost user={user} onBack={() => navigate("/posts")} onPublished={() => navigate("/posts")} />
              </RequireAdmin>
            </RequireAuth>
          } />
          <Route path="/user" element={
            <RequireAuth user={user}>
              <UserPage user={user} onLogout={handleLogout} />
            </RequireAuth>
          } />
          <Route path="/admin" element={
            <RequireAuth user={user}>
              <RequireAdmin user={user}>
                <AdminPage user={user} onLogout={handleLogout} onViewPost={(id: number) => navigate(`/posts/${id}`)} />
              </RequireAdmin>
            </RequireAuth>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
