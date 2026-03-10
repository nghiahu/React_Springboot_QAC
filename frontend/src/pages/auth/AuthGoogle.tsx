import { useEffect } from "react";
import { socialLogin } from "../../apis/auth.api";
import { useNavigate } from "react-router-dom";
import "../../styles/AuthCallback.css";

export default function AuthGoogleCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("code");
    if (!code) return;

    (async () => {
      try {
        const res = await socialLogin(
          { code, redirectUri: "http://localhost:3000/auth/google/callback" },
          "google"
        );

        const token =
          res?.data?.token ||
          res?.token ||
          res?.data?.data?.token ||
          res?.data?.accessToken;

        if (!token) return;

        localStorage.setItem("token", token);
        navigate("/");
      } catch (err) {
        console.error(err);
      }
    })();
  }, [navigate]);

  return (
    <div className="auth-callback">
      <div className="auth-card">
        <div className="spinner" />
        <h2>Đang đăng nhập</h2>
        <p>Vui lòng đợi trong giây lát…</p>
      </div>
    </div>
  );
}
