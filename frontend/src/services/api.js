import { jwtDecode } from "jwt-decode";

export const decodeToken = function () {
    return jwtDecode(accessToken);
};

let accessToken = "";

export const setToken = function (token) {
    accessToken = token;
};

export const apiRequest = async function (url, method = "GET", data = null) {
    const headers = {
        "Content-Type": "application/json",
    };

    // 如果已有访问令牌，就将它作为 Bearer Token 加入请求头
    if (accessToken) {
        headers["Authorization"] = `Bearer ${accessToken}`;
    }

    const config = {
        method: method,
        headers: headers,
    };

    if (data) {
        config.body = JSON.stringify(data);
    }

    try {
        let response = await fetch(url, config);

        // --- 自动刷新访问令牌 ---
        // 收到 401（未授权）或 403（禁止访问）时尝试刷新，登录请求除外
        if ((response.status === 401 || response.status === 403) && url !== "/api/login") {
            console.log("Access token expired, attempting silent refresh...");

            // 调用刷新接口，由浏览器自动携带 HttpOnly 的 refreshToken Cookie
            const refreshResponse = await fetch("/api/refresh", { method: "POST" });

            if (refreshResponse.ok) {
                const refreshData = await refreshResponse.json();

                // 保存新的访问令牌
                setToken(refreshData.token);

                // 把原请求的 Authorization 请求头换成新的访问令牌
                config.headers["Authorization"] = `Bearer ${refreshData.token}`;

                // 重新发送原来的请求
                response = await fetch(url, config);
            } else {
                // 刷新失败时，清除访问令牌并提示重新登录
                setToken("");
                throw new Error("Session expired. Please log in again.");
            }
        }
        // -------------------------------------------

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `HTTP error! Status: ${response.status}`);
        }

        // 响应为 204 时直接返回 null，其余成功响应解析为 JSON
        if (response.status === 204) return null;
        return await response.json();

    } catch (error) {
        console.error("API Request Failed:", error);
        throw error;
    }
};
