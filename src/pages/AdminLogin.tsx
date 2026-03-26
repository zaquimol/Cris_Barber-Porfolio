import React, { useState } from "react";
import { auth } from "../firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/admin");
    } catch (err: any) {
      console.error("Login error:", err);
      setError("Credenciales inválidas. Por favor, inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-surface p-10 border border-outline shadow-xl"
      >
        <div className="text-center mb-10">
          <h1 className="text-3xl font-headline font-bold text-primary mb-2">Acceso Admin</h1>
          <p className="text-on-surface-variant text-sm uppercase tracking-widest">Barbería Cris</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-8">
          <div>
            <label className="block text-xs uppercase tracking-[0.2em] text-on-surface-variant mb-3 font-bold">Correo Electrónico</label>
            <input 
              required
              type="email" 
              className="w-full bg-transparent border-b-2 border-outline focus:border-primary focus:ring-0 transition-all text-on-surface py-3 outline-none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.2em] text-on-surface-variant mb-3 font-bold">Contraseña</label>
            <input 
              required
              type="password" 
              className="w-full bg-transparent border-b-2 border-outline focus:border-primary focus:ring-0 transition-all text-on-surface py-3 outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <p className="text-red-600 text-sm font-bold text-center">{error}</p>
          )}

          <button 
            disabled={loading}
            className="w-full bg-primary text-on-primary font-bold py-5 hover:bg-on-surface-variant transition-all uppercase text-sm tracking-[0.3em] shadow-lg disabled:opacity-50"
          >
            {loading ? "Iniciando sesión..." : "Entrar"}
          </button>
        </form>

        <div className="mt-10 text-center">
          <a href="/" className="text-xs uppercase tracking-widest text-on-surface-variant hover:text-primary transition-colors">Volver a la web</a>
        </div>
      </motion.div>
    </div>
  );
}
