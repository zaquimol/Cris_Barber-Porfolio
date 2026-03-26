import React, { useState, useEffect } from "react";
import { auth, db } from "../firebase";
import { signOut } from "firebase/auth";
import { 
  collection, 
  onSnapshot, 
  deleteDoc, 
  doc, 
  addDoc, 
  updateDoc, 
  Timestamp, 
  query, 
  orderBy 
} from "firebase/firestore";
import { 
  LogOut, 
  Plus, 
  Trash2, 
  Edit2, 
  Calendar as CalendarIcon, 
  Clock, 
  User, 
  Phone, 
  Scissors,
  X,
  Check
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Appointment {
  id: string;
  name: string;
  phone: string;
  service: string;
  date: Timestamp;
}

const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.72.937 3.659 1.432 5.634 1.433h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

export default function AdminDashboard() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    service: "Corte de Cabello",
    date: "",
    time: "09:00"
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, "appointments"), orderBy("date", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Appointment[];
      setAppointments(docs);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const [year, month, day] = formData.date.split("-").map(Number);
    const [hours, minutes] = formData.time.split(":").map(Number);
    const appointmentDate = new Date(year, month - 1, day, hours, minutes);

    // Check if slot is taken
    const isTaken = appointments.some(apt => {
      // If we are editing, we don't want to conflict with the current appointment itself
      if (editingId && apt.id === editingId) return false;
      const aptDate = apt.date.toDate();
      return aptDate.getTime() === appointmentDate.getTime();
    });

    if (isTaken) {
      setError("Este horario ya está reservado por otro cliente.");
      return;
    }

    const data = {
      name: formData.name,
      phone: formData.phone,
      service: formData.service,
      date: Timestamp.fromDate(appointmentDate)
    };

    try {
      if (editingId) {
        await updateDoc(doc(db, "appointments", editingId), data);
      } else {
        await addDoc(collection(db, "appointments"), data);
      }
      closeModal();
    } catch (error) {
      console.error("Error saving appointment:", error);
    }
  };

  const openModal = (appointment?: Appointment) => {
    if (appointment) {
      const date = appointment.date.toDate();
      setFormData({
        name: appointment.name,
        phone: appointment.phone,
        service: appointment.service,
        date: date.toISOString().split("T")[0],
        time: date.toTimeString().split(" ")[0].substring(0, 5)
      });
      setEditingId(appointment.id);
    } else {
      setFormData({
        name: "",
        phone: "",
        service: "Corte de Cabello",
        date: "",
        time: "09:00"
      });
      setEditingId(null);
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setError(null);
  };

  const handleDelete = async (id: string) => {
    if (confirm("¿Estás seguro de que quieres eliminar esta cita?")) {
      await deleteDoc(doc(db, "appointments", id));
    }
  };

  const formatDate = (timestamp: Timestamp) => {
    const d = timestamp.toDate();
    return d.toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit", year: "numeric" });
  };

  const formatTime = (timestamp: Timestamp) => {
    const d = timestamp.toDate();
    return d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="min-h-screen bg-surface font-body">
      {/* Header */}
      <header className="bg-primary text-on-primary py-6 px-6 shadow-lg sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-headline font-bold">Dashboard Admin</h1>
            <span className="text-xs uppercase tracking-widest opacity-60 border-l border-white/20 pl-4 hidden md:block">Barbería Cris</span>
          </div>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 text-xs uppercase tracking-widest font-bold hover:opacity-80 transition-opacity"
          >
            <LogOut className="w-4 h-4" />
            Cerrar Sesión
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-12 px-6">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-4xl font-headline font-bold text-primary mb-2">Citas Programadas</h2>
            <p className="text-on-surface-variant text-sm uppercase tracking-widest">Gestiona las reservas de tus clientes</p>
          </div>
          <button 
            onClick={() => openModal()}
            className="bg-primary text-on-primary px-8 py-4 font-bold flex items-center gap-3 hover:bg-on-surface-variant transition-all uppercase text-xs tracking-widest shadow-xl"
          >
            <Plus className="w-4 h-4" />
            Nueva Cita
          </button>
        </div>

        {/* Appointments Table */}
        <div className="bg-white border border-outline shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-surface border-b border-outline">
                  <th className="px-6 py-5 text-xs uppercase tracking-widest font-bold text-on-surface-variant">Cliente</th>
                  <th className="px-6 py-5 text-xs uppercase tracking-widest font-bold text-on-surface-variant">Servicio</th>
                  <th className="px-6 py-5 text-xs uppercase tracking-widest font-bold text-on-surface-variant">Fecha & Hora</th>
                  <th className="px-6 py-5 text-xs uppercase tracking-widest font-bold text-on-surface-variant">Teléfono</th>
                  <th className="px-6 py-5 text-xs uppercase tracking-widest font-bold text-on-surface-variant text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline">
                {appointments.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-20 text-center text-on-surface-variant italic">
                      No hay citas programadas.
                    </td>
                  </tr>
                ) : (
                  appointments.map((apt) => (
                    <tr key={apt.id} className="hover:bg-surface/50 transition-colors">
                      <td className="px-6 py-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-surface rounded-full flex items-center justify-center text-primary">
                            <User className="w-5 h-5" />
                          </div>
                          <span className="font-headline font-bold text-primary">{apt.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-6">
                        <span className="text-sm text-on-surface-variant flex items-center gap-2">
                          <Scissors className="w-4 h-4" />
                          {apt.service}
                        </span>
                      </td>
                      <td className="px-6 py-6">
                        <div className="text-sm">
                          <p className="font-bold text-primary flex items-center gap-2">
                            <CalendarIcon className="w-4 h-4 opacity-50" />
                            {formatDate(apt.date)}
                          </p>
                          <p className="text-on-surface-variant flex items-center gap-2 mt-1">
                            <Clock className="w-4 h-4 opacity-50" />
                            {formatTime(apt.date)}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-6">
                        <span className="text-sm font-bold text-primary flex items-center gap-2">
                          <Phone className="w-4 h-4 opacity-50" />
                          {apt.phone}
                        </span>
                      </td>
                      <td className="px-6 py-6 text-right">
                        <div className="flex justify-end gap-2">
                          <a 
                            href={`https://wa.me/${apt.phone.replace(/\+/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-3 bg-[#25D366] text-white rounded-full hover:scale-110 transition-transform shadow-md"
                            title="Contactar por WhatsApp"
                          >
                            <WhatsAppIcon className="w-4 h-4" />
                          </a>
                          <button 
                            onClick={() => openModal(apt)}
                            className="p-3 bg-surface text-primary rounded-full hover:bg-primary hover:text-white transition-all shadow-md"
                            title="Editar"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDelete(apt.id)}
                            className="p-3 bg-surface text-red-600 rounded-full hover:bg-red-600 hover:text-white transition-all shadow-md"
                            title="Eliminar"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Modal Form */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white p-10 shadow-2xl border border-outline"
            >
              <button 
                onClick={closeModal}
                className="absolute top-6 right-6 p-2 hover:bg-surface rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>

              <h3 className="text-3xl font-headline font-bold text-primary mb-2">
                {editingId ? "Editar Cita" : "Nueva Cita"}
              </h3>
              <p className="text-on-surface-variant text-xs uppercase tracking-widest mb-10">
                Completa los detalles de la reserva
              </p>

              {error && (
                <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <label className="block text-xs uppercase tracking-[0.2em] text-on-surface-variant mb-3 font-bold">Nombre del Cliente</label>
                    <input 
                      required
                      type="text" 
                      className="w-full bg-transparent border-b-2 border-outline focus:border-primary focus:ring-0 transition-all text-on-surface py-3 outline-none"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-[0.2em] text-on-surface-variant mb-3 font-bold">Teléfono</label>
                    <input 
                      required
                      type="tel" 
                      className="w-full bg-transparent border-b-2 border-outline focus:border-primary focus:ring-0 transition-all text-on-surface py-3 outline-none"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <label className="block text-xs uppercase tracking-[0.2em] text-on-surface-variant mb-3 font-bold">Servicio</label>
                    <select 
                      className="w-full bg-transparent border-b-2 border-outline focus:border-primary focus:ring-0 transition-all text-on-surface py-3 outline-none appearance-none"
                      value={formData.service}
                      onChange={(e) => setFormData({...formData, service: e.target.value})}
                    >
                      <option>Corte de Cabello</option>
                      <option>Barba Ritual</option>
                      <option>Servicio Completo</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-[0.2em] text-on-surface-variant mb-3 font-bold">Fecha</label>
                    <input 
                      required
                      type="date" 
                      className="w-full bg-transparent border-b-2 border-outline focus:border-primary focus:ring-0 transition-all text-on-surface py-3 outline-none"
                      value={formData.date}
                      onChange={(e) => setFormData({...formData, date: e.target.value})}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.2em] text-on-surface-variant mb-3 font-bold">Horario</label>
                  <select 
                    className="w-full bg-transparent border-b-2 border-outline focus:border-primary focus:ring-0 transition-all text-on-surface py-3 outline-none appearance-none"
                    value={formData.time}
                    onChange={(e) => setFormData({...formData, time: e.target.value})}
                  >
                    {["09:00", "10:00", "11:00", "12:00", "17:00", "18:00", "19:00"].map(time => {
                      const isTaken = appointments.some(apt => {
                        if (editingId && apt.id === editingId) return false;
                        const aptDate = apt.date.toDate();
                        const [year, month, day] = formData.date.split("-").map(Number);
                        const [hours, minutes] = time.split(":").map(Number);
                        const checkDate = new Date(year, month - 1, day, hours, minutes);
                        return aptDate.getTime() === checkDate.getTime();
                      });
                      return (
                        <option key={time} value={time} disabled={isTaken}>
                          {time} {isTaken ? "(Ocupado)" : ""}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="flex gap-4 pt-6">
                  <button 
                    type="button"
                    onClick={closeModal}
                    className="flex-1 border-2 border-outline text-on-surface-variant font-bold py-5 hover:bg-surface transition-all uppercase text-xs tracking-[0.2em]"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 bg-primary text-on-primary font-bold py-5 hover:bg-on-surface-variant transition-all uppercase text-xs tracking-[0.2em] shadow-lg flex items-center justify-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    {editingId ? "Guardar Cambios" : "Crear Cita"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
