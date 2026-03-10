import { useEffect } from "react";
import { socialLogin } from "../../apis/auth.api";
import { useNavigate } from "react-router-dom";

export default function AuthFacebookCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    console.log("Callback render!");
    const code = new URLSearchParams(window.location.search).get("code");
    console.log("Code nhận được:", code);

    if (!code) return;

    (async () => {
      try {
        const res = await socialLogin(
          { code, redirectUri: "http://localhost:3000/auth/facebook/callback" },
          "facebook"
        );
        console.log("API trả về (socialLogin):", res);

        // Các biến có thể nằm ở nhiều chỗ, thử lần lượt:
        const token =
          res?.data?.token ||       // nếu backend trả { data: { token } } và axios đã unwrap .data?
          res?.token ||            // nếu backend trả { token }
          res?.data?.data?.token ||// nếu backend trả { status..., data: { token } }
          res?.data?.accessToken;  // thử thêm fallback

        if (!token) {
          console.error("Không tìm thấy token trong response:", res);
          // hiển thị lỗi cho user hoặc redirect tới login page
          return;
        }

        localStorage.setItem("token", token);
        navigate("/");
      } catch (err) {
        console.error("socialLogin lỗi:", err);
      }
    })();
  }, [navigate]);

  return <p>Đang đăng nhập bằng Facebook...</p>;
}
