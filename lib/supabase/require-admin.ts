// Helper dùng chung cho API route cần quyền quản trị (chỉ chạy phía server).

import { NextResponse } from "next/server";
import { getSupabaseServerClient, getSupabaseServiceClient } from "./server";
import { isAdminUser } from "./admin";

export async function requireAdmin() {
  const server = getSupabaseServerClient();
  if (!server) {
    return {
      error: NextResponse.json(
        { error: "Chưa cấu hình database.", configured: false },
        { status: 503 }
      ),
    };
  }
  const {
    data: { user },
  } = await server.auth.getUser();
  if (!user) {
    return {
      error: NextResponse.json(
        { error: "Bạn chưa đăng nhập." },
        { status: 401 }
      ),
    };
  }
  const service = getSupabaseServiceClient();
  if (!service) {
    return {
      error: NextResponse.json(
        { error: "Chưa cấu hình database.", configured: false },
        { status: 503 }
      ),
    };
  }
  if (!(await isAdminUser(service, user.id, user.email))) {
    return {
      error: NextResponse.json(
        { error: "Bạn không có quyền quản trị." },
        { status: 403 }
      ),
    };
  }
  return { service, user };
}
