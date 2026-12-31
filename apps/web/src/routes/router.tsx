import { createBrowserRouter } from 'react-router';
import { RegisterPage, VerifyOtpPage } from '../features/auth';
import { HomePage } from '../features/home';
import { PlaceholderPage } from './PlaceholderPage';

export const router = createBrowserRouter([
  { path: '/', element: <HomePage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/register/verify', element: <VerifyOtpPage /> },
  { path: '/login', element: <PlaceholderPage title="Đăng nhập" /> },
  { path: '*', element: <PlaceholderPage title="Trang chưa có" /> },
]);
