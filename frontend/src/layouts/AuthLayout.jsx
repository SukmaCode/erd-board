import React, { useState } from "react";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import Button from "../components/ui/button";
import ErdBoard from "../components/ErdBoard";

export default function AuthLayout() {
  const [tabActive, setTabActive] = useState("Register");
  return (
    <div className="flex flex-col md:flex-row min-h-screen w-full">
      <div className="bg-primary w-full p-4 md:w-4/5 md:flex md:flex-col md:gap-4 md:justify-between">
        <div className="flex items-center gap-4">
          <img src="" alt="Logo" />
          <span className="text-surface">ERD Board</span>
        </div>

        <div className="gap-10 hidden justify-center items-center md:flex">
          <ErdBoard
            headerName="orders"
            columns={[
              { name: "id", type: "BIGINT", key: "PK" },
              { name: "user_id", type: "BIGINT", key: "FK" },
              { name: "total_amount", type: "DECIMAL(12,2)" },
              { name: "status", type: "VARCHAR(30)" },
            ]}
          />
          <ErdBoard
            headerName="order_items"
            columns={[
              { name: "id", type: "BIGINT", key: "PK" },
              { name: "order_id", type: "BIGINT", key: "FK" },
              { name: "quantity", type: "INT" },
              { name: "unit_price", type: "DECIMAL(12,2)" },
            ]}
          />
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="text-surface text-lg font-bold">
            Rancang Skema tabel, simpan riwayat versi, dan ekspor SQL siap
            pakai.
          </h2>
          <p className="text-surface/40 text-sm font-semibold">
            Workspace ERD Kolaboratif dengan kontrol akses tim dan tautan baca
            publik
          </p>
        </div>
      </div>

      <div className="h-screen flex flex-col gap-2 p-4 md:px-10 bg-surface md:w-4/5">
        <div className="relative w-full flex flex-row items-start p-1 bg-secondary/20 rounded-sm">
          <Button
            onClick={() => setTabActive("Login")}
            className={`relative z-10 flex-1 text-xs cursor-pointer ${
              tabActive === "Login"
                ? "bg-primary text-surface"
                : "bg-transparent"
            }`}>
            Masuk
          </Button>

          <Button
            onClick={() => setTabActive("Register")}
            className={`relative z-10 flex-1 text-xs cursor-pointer ${
              tabActive === "Register"
                ? "bg-primary text-surface"
                : "bg-transparent"
            }`}>
            Daftar Akun
          </Button>
          <div
            className={`absolute top-1 bottom-1 left-1
            w-[calc(50%-4px)] bg-primary rounded-sm
            transition-transform duration-300 ease-in-out
            ${
              tabActive === "Register" ? "translate-x-full" : "translate-x-0"
            }`}></div>
        </div>
        {tabActive === "Login" && <Login />}
        {tabActive === "Register" && <Register />}
      </div>
    </div>
  );
}
