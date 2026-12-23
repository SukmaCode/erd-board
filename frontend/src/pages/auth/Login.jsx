import React, { useState } from "react";
import { useMutation, useMutationState } from "@tanstack/react-query";
import Label from "../../components/ui/label";
import Input from "../../components/ui/input";
import Button from "../../components/ui/button";
import { CircleExclamationPoint, Eye, EyeOff } from "lucide-react";
import { loginService } from "../../services/authService";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState("");
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const mutation = useMutation({
    mutationFn: loginService,

    onSuccess: (data) => {
      console.log("Registrasi berhasil:", data);

      setForm({
        name: "",
        email: "",
        password: "",
      });
    },

    onError: (error) => {
      console.log(error.response?.data);
    },
  });

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  function handleSubmit(e) {
    e.preventDefault();
    mutation.mutate(e);
  }
  return (
    <div className="w-full gap-2">
      <h3 className="text-md font-bold">Masuk Ke Workspace</h3>
      <p className="text-xs text-black/40">
        Gunakan akun terdaftar untuk mengelola diagram ERD Anda
      </p>
      {errors && (
        <div className="bg-error/10 p-2 rounded-sm border border-error text-error flex items-center gap-2 mt-4">
          <CircleExclamationPoint size={20} />{" "}
          <p className="text-sm">{errors}</p>
        </div>
      )}
      <form onSubmit={handleSubmit} className="">
        <div className="flex flex-col gap-2 mt-4">
          <Label htmlFor="email" classname="text-xs font-semibold">
            Email
          </Label>
          <Input
            classname="text-xs"
            type="email"
            id="email"
            name="email"
            value={form.email}
            onchange={handleChange}
            placeholder="Masukkan Email"
          />
        </div>

        <div className="relative flex flex-col gap-2 mt-4">
          <Label htmlFor="password" classname="text-xs font-semibold">
            Password
          </Label>
          <Input
            classname="text-xs"
            type={showPassword ? "text" : "password"}
            id="password"
            name="password"
            value={form.password}
            onchange={handleChange}
            placeholder="Masukkan Password"
          />
          {!showPassword ? (
            <EyeOff
              className="absolute right-2 bottom-1.5 cursor-pointer"
              size={20}
              onClick={() => setShowPassword(true)}
            />
          ) : (
            <Eye
              className="absolute right-2 bottom-1.5 cursor-pointer"
              size={20}
              onClick={() => setShowPassword(false)}
            />
          )}
        </div>

        <Button
          type="submit"
          className="bg-primary w-full text-surface text-xs mt-4">
          Masuk ke Workspace
        </Button>
      </form>
    </div>
  );
}
