
"use client";

import { signOut } from "next-auth/react";

export default function LogoutButton() {
  return (
    <button
      onClick={() => signOut({ redirectTo: "/" })}
      className="rounded-full border border-[#d9ded5] px-5 py-2.5 text-sm font-semibold text-[#526e57] transition hover:bg-[#eeeee7]"
    >
      Log out
    </button>
  );
}
