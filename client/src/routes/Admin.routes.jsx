import { Navigate, Route } from "react-router-dom";

import AdminLayout from "../layouts/AdminLayout";
import Dashboard from "../pages/Admin/Dashboard";
import AdminLogin from "../pages/Auth/AdminLogin";
import Profile from "../pages/Admin/Profile";
import RoomTypes from "../pages/Admin/RoomTypes";
import Rooms from "../pages/Admin/Rooms";
import Users from "../pages/Admin/Users";

import { AdminGuestRoute, AdminPrivateRoute } from '../utils/guards/admin.guard.jsx'

const AdminRoutes = (
  <>
    <Route>
      <Route element={<AdminPrivateRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="profile" element={<Profile />} />
          <Route path="profile/:adminId" element={<Profile />} />

          <Route path="users" element={<Users key="admin-users" />} />

          <Route
            path="owner-approvals"
            element={
              // key buộc trang này mount lại với bộ lọc mặc định "Chờ duyệt",
              // tránh việc React giữ state cũ khi chuyển từ trang Người dùng sang.
              <Users
                key="admin-owner-approvals"
                defaultType="owners"
                defaultStatusFilter="3"
                title="Duyệt tài khoản Chủ trọ"
                description="Xem thông tin đăng ký và phê duyệt tài khoản Chủ trọ mới trước khi họ đăng nhập."
                showTypeToggle={false}
              />
            }
          />

          <Route path="room-types" element={<RoomTypes />} />

          <Route path="rooms" element={<Rooms />} />
        </Route>
      </Route>

      {/* Login */}
      <Route element={<AdminGuestRoute />}>
        <Route path="/admin/login" element={<AdminLogin />} />
      </Route>
    </Route>

  </>
);

export default AdminRoutes;
