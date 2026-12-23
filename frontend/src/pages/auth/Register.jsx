import React, { useState } from "react";
import Label from "../../components/ui/label";
import Input from "../../components/ui/input";
import Button from "../../components/ui/button";

export default function Register() {
  const labelData = [
    {
      labelName: "Nama",
      htmlFor: "name",
      name: "name",
      type: "text",
      id: "name",
      placeholder: "Masukkan Nama Lengkap",
      autoComplete: "name",
      required: true,
    },
    {
      labelName: "Username",
      htmlFor: "username",
      name: "username",
      type: "text",
      id: "username",
      placeholder: "Masukkan username",
      autoComplete: "username",
      required: true,
    },
    {
      labelName: "Email",
      htmlFor: "email",
      name: "email",
      type: "email",
      id: "email",
      placeholder: "Masukkan email",
      autoComplete: "email",
      required: true,
    },
    {
      labelName: "Password",
      htmlFor: "password",
      name: "password",
      type: "password",
      id: "password",
      placeholder: "Masukkan password",
      autoComplete: "new-password",
      minLength: 8,
      required: true,
    },
    {
      labelName: "Confirm Password",
      htmlFor: "confirm-password",
      name: "confirm-password",
      type: "password",
      id: "confirm-password",
      placeholder: "Masukkan konfirmasi password",
      autoComplete: "new-password",
      minLength: 8,
      required: true,
    },
  ];

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    "confirm-password": "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  return (
    <div>
      <h3 className="text-md font-bold">Daftar akun </h3>
      <form action="">
        <div className="flex flex-col gap-2 mt-2">
          {labelData.map((item) => (
            <div key={item.id} className="flex flex-col gap-2">
              <Label htmlFor={item.htmlFor} classname="text-xs font-semibold">
                {item.labelName}
              </Label>
              <Input {...item} classname="text-xs" value={formData[item.id]} />
            </div>
          ))}
        </div>
        <Button
          type="submit"
          className="bg-primary w-full text-surface text-xs mt-4">
          Daftar
        </Button>
      </form>
    </div>
  );
}
