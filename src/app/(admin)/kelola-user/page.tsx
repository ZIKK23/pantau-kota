"use client";

import { useEffect, useState } from "react";
import { FileText, Search, ShieldCheck, ToggleLeft, ToggleRight, Trash2, Users } from "lucide-react";
import Toast from "@/components/ui/Toast";
import { useSession } from "@/hooks/useAuthSession";
import { useToast } from "@/hooks/useToast";
import Spinner from "@/components/ui/Spinner";

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  _count: { laporan: number };
};

export default function KelolaUserPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { data: session } = useSession();
  const { toasts, removeToast, error: toastError } = useToast();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/user");
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      console.error("Gagal mengambil data user:", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleAktif = async (id: string, isActive: boolean) => {
    setUpdating(id);
    try {
      const res = await fetch(`/api/user/profile/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !isActive }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, isActive: !isActive } : u))
      );
    } catch (err) {
      console.error("Gagal update user:", err);
      toastError(err instanceof Error ? err.message : "Status akun gagal diubah.");
    } finally {
      setUpdating(null);
    }
  };

  const hapusUser = async (id: string, name: string) => {
    if (!confirm(`Yakin hapus user "${name}"? Semua laporan user ini ikut terhapus.`)) return;
    try {
      const res = await fetch(`/api/user/profile/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error((await res.json()).error);
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      console.error("Gagal hapus user:", err);
      toastError(err instanceof Error ? err.message : "Pengguna gagal dihapus.");
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full min-h-screen overflow-x-hidden bg-surface">
      {toasts.map((t) => (
        <Toast key={t.id} message={t.message} type={t.type} onClose={() => removeToast(t.id)} />
      ))}
      <div className="max-w-7xl mx-auto w-full p-4 sm:p-6 lg:p-8">
        <h1 className="mb-6 text-2xl sm:text-3xl font-display font-semibold text-on-surface">Pengguna</h1>

        <div className="relative mb-6">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground"
            strokeWidth={1.5}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari..."
            aria-label="Cari nama atau email"
            className="w-full h-12 pl-12 pr-4 bg-surface-container-lowest rounded-xl border border-outline-variant/15 focus:border-primary focus:outline-none text-sm text-on-surface placeholder:text-muted-foreground"
          />
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <Spinner size="lg" />
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredUsers.length === 0 && (
          <div className="bg-surface-container-lowest rounded-2xl shadow-ambient p-12 text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-surface-container-low rounded-full flex items-center justify-center">
              <Users className="w-8 h-8 text-muted-foreground" strokeWidth={1.5} />
            </div>
            <h3 className="text-lg font-semibold text-on-surface mb-2">
              Tidak ditemukan
            </h3>
          </div>
        )}

        {/* Data List (Cards for Mobile & Desktop) */}
        {!loading && filteredUsers.length > 0 && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
            {filteredUsers.map((user) => (
              <div
                key={user.id}
                className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-surface-container-lowest rounded-2xl shadow-ambient"
              >
                <div
                  className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center font-bold ${
                    user.role === "ADMIN" ? "bg-primary text-white" : "bg-primary/10 text-primary"
                  } ${user.isActive ? "" : "opacity-50"}`}
                  aria-hidden="true"
                >
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="flex items-center gap-1.5 text-sm sm:text-base font-semibold text-on-surface">
                    <span className="truncate">{user.name}</span>
                    {user.role === "ADMIN" && (
                      <span title="Admin" className="shrink-0 text-primary">
                        <ShieldCheck className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                        <span className="sr-only">Admin</span>
                      </span>
                    )}
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-foreground truncate">{user.email}</p>
                </div>
                <span
                  className="flex items-center gap-1 text-sm font-semibold tabular-nums text-muted-foreground"
                  title="Laporan dibuat"
                >
                  <FileText className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                  {user._count?.laporan || 0}
                  <span className="sr-only"> laporan</span>
                </span>
                {user.id !== session?.user?.id && (
                  <div className="flex items-center">
                    <button
                      role="switch"
                      aria-checked={user.isActive}
                      aria-label={`Akun ${user.name} aktif`}
                      title={user.isActive ? "Nonaktifkan" : "Aktifkan"}
                      onClick={() => toggleAktif(user.id, user.isActive)}
                      disabled={updating === user.id}
                      className="p-2 rounded-xl hover:bg-surface-container-low text-muted-foreground transition-colors disabled:opacity-40"
                    >
                      {user.isActive ? (
                        <ToggleRight className="w-7 h-7 text-tertiary" strokeWidth={1.5} />
                      ) : (
                        <ToggleLeft className="w-7 h-7" strokeWidth={1.5} />
                      )}
                    </button>
                    {user.role !== "ADMIN" && (
                      <button
                        onClick={() => hapusUser(user.id, user.name)}
                        aria-label={`Hapus ${user.name}`}
                        title="Hapus"
                        className="p-2.5 rounded-xl text-muted-foreground hover:bg-error/10 hover:text-error transition-colors"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}