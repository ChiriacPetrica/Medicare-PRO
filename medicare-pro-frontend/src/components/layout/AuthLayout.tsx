import React from "react";

interface AuthLayoutProps {
  children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  return (
    <div className="auth-theme relative min-h-screen w-full overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: 'url("/background.png")' }}
      />

      <div className="absolute inset-0 bg-[#134525]/20 backdrop-blur-sm" />

      <div className="relative z-10">{children}</div>
    </div>
  );
};
