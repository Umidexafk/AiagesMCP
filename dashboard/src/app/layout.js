"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.metadata = void 0;
exports.default = RootLayout;
require("./globals.css");
exports.metadata = {
    title: "AegisMCP Security Dashboard",
    description: "Enterprise Control Plane for AegisMCP Proxy",
};
function RootLayout({ children, }) {
    return (<html lang="en" className="dark h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>);
}
