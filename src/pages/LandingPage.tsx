/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from "motion/react";
import { 
  Menu, 
  X, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  Calendar as CalendarIcon, 
  MapPin, 
  Phone, 
  Clock,
  Instagram,
  Facebook,
  MessageCircle
} from "lucide-react";
import React, { useState, useEffect } from "react";
import { db } from "../firebase";
import { collection, addDoc, Timestamp, query, onSnapshot } from "firebase/firestore";

import logoImg from "../assets/img/logo_transparent.webp";
import heroImg from "../assets/img/hero.webp";
import aboutImg from "../assets/img/about.webp";
import barber1Img from "../assets/img/barber1.webp";
import barber2Img from "../assets/img/barber2.webp";
import gallery1Img from "../assets/img/gallery1.webp";
import gallery2Img from "../assets/img/gallery2.webp";
import gallery3Img from "../assets/img/gallery3.webp";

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

const IMAGES = {
  logo: logoImg,
  hero: heroImg,
  about: aboutImg,
  barber1: barber1Img,
  barber2: barber2Img,
  gallery1: gallery1Img,
  gallery2: gallery2Img,
  gallery3: gallery3Img
};

export default function LandingPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [bookingData, setBookingData] = useState({
    name: "",
    phone: "",
    service: "Corte de Cabello",
    date: "",
    time: "09:00"
  });
  const [isBooking, setIsBooking] = useState(false);
  const [bookingStatus, setBookingStatus] = useState<"idle" | "success" | "error" | "taken">("idle");
  const [existingAppointments, setExistingAppointments] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, "appointments"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const apps = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setExistingAppointments(apps);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsBooking(true);
    setBookingStatus("idle");

    try {
      // Create a Date object from the date and time strings
      const [year, month, day] = bookingData.date.split("-").map(Number);
      const [hours, minutes] = bookingData.time.split(":").map(Number);
      const appointmentDate = new Date(year, month - 1, day, hours, minutes);
      const appointmentTimestamp = Timestamp.fromDate(appointmentDate);

      // Check if slot is taken
      const isTaken = existingAppointments.some(apt => {
        const aptDate = apt.date.toDate();
        return aptDate.getTime() === appointmentDate.getTime();
      });

      if (isTaken) {
        setBookingStatus("taken");
        setIsBooking(false);
        return;
      }

      await addDoc(collection(db, "appointments"), {
        name: bookingData.name,
        phone: bookingData.phone,
        service: bookingData.service,
        date: appointmentTimestamp
      });

      setBookingStatus("success");
      setBookingData({
        name: "",
        phone: "",
        service: "Corte de Cabello",
        date: "",
        time: "09:00"
      });
      setTimeout(() => setBookingStatus("idle"), 5000);
    } catch (error) {
      console.error("Error booking appointment:", error);
      setBookingStatus("error");
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-background font-body selection:bg-secondary/30">
      {/* Floating WhatsApp Button */}
      <a 
        href="https://wa.me/595994671234"
        className="fixed bottom-6 right-6 z-50 bg-[#25D366] text-white p-4 rounded-full shadow-lg hover:scale-110 transition-transform flex items-center justify-center"
        aria-label="Contactar por WhatsApp"
      >
        <WhatsAppIcon className="w-6 h-6" />
      </a>

      {/* Navigation */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-white/95 backdrop-blur-md border-b border-outline py-3' : 'bg-transparent py-6'}`}>
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <img 
            src={IMAGES.logo} 
            alt="Barbería Cris Logo" 
            className={`h-10 w-auto object-contain transition-all duration-300 ${!isScrolled ? 'brightness-0 invert' : ''}`}
          />
          
          <div className="hidden md:flex items-center space-x-10">
            {[
              { label: 'Quiénes Somos', id: 'quienes-somos' },
              { label: 'Galería', id: 'galeria' },
              { label: 'Reserva', id: 'reserva' },
              { label: 'Ubicación', id: 'ubicacion' }
            ].map((item) => (
              <a 
                key={item.id}
                href={`#${item.id}`}
                className={`text-xs uppercase tracking-[0.2em] font-semibold transition-colors hover:text-on-surface-variant ${isScrolled ? 'text-on-surface' : 'text-white'}`}
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="flex items-center space-x-4">
            <a 
              href="#reserva" 
              className={`hidden md:block px-6 py-3 text-xs uppercase tracking-widest font-bold transition-all ${isScrolled ? 'bg-primary text-on-primary hover:bg-on-surface-variant' : 'bg-white text-black hover:bg-white/90'}`}
            >
              Reservar Cita
            </a>
            <button 
              className={`md:hidden p-2 ${isScrolled ? 'text-on-surface' : 'text-white'}`}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-full left-0 w-full bg-white border-b border-outline p-6 md:hidden flex flex-col space-y-4 shadow-xl"
          >
            {[
              { label: 'Quiénes Somos', id: 'quienes-somos' },
              { label: 'Galería', id: 'galeria' },
              { label: 'Reserva', id: 'reserva' },
              { label: 'Ubicación', id: 'ubicacion' }
            ].map((item) => (
              <a 
                key={item.id}
                href={`#${item.id}`}
                className="text-sm uppercase tracking-widest font-semibold text-on-surface"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {item.label}
              </a>
            ))}
            <a 
              href="#reserva" 
              className="bg-primary text-on-primary px-6 py-4 text-center text-xs uppercase tracking-widest font-bold"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Reservar Cita
            </a>
          </motion.div>
        )}
      </nav>

      {/* Hero Section */}
      <header className="relative h-screen w-full flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-black/50 z-10"></div>
        <img 
          src={IMAGES.hero} 
          alt="Interior de una barbería clásica" 
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="relative z-20 text-center px-6 max-w-4xl">
          <motion.span 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-white/80 font-label text-xs md:text-sm uppercase tracking-[0.4em] mb-6 block font-bold"
          >
            LEGACY & LATHER • EST 1992
          </motion.span>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-5xl md:text-9xl font-headline font-bold text-white mb-8 tracking-tighter"
          >
            Barbería Cris
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="text-lg md:text-2xl font-headline italic text-white/90 mb-12 max-w-2xl mx-auto border-y border-white/20 py-6"
          >
            Estilo y tradición en cada corte.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="flex flex-col md:flex-row gap-6 justify-center items-center"
          >
            <a 
              href="#reserva" 
              className="w-full md:w-auto bg-white text-black font-bold px-12 py-5 hover:bg-black hover:text-white transition-all uppercase text-sm tracking-[0.2em]"
            >
              Reserva tu cita
            </a>
            <a 
              href="#galeria" 
              className="w-full md:w-auto border-2 border-white text-white px-12 py-5 hover:bg-white hover:text-black transition-all uppercase text-sm tracking-[0.2em] backdrop-blur-sm"
            >
              Ver Galería
            </a>
          </motion.div>
        </div>
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 animate-bounce text-white">
          <ArrowRight className="rotate-90 w-8 h-8" />
        </div>
      </header>

      {/* About Section */}
      <section id="quienes-somos" className="py-32 px-6 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          <div className="lg:col-span-5">
            <span className="text-on-surface-variant font-label text-xs uppercase tracking-widest mb-4 block font-bold">Nuestra Historia</span>
            <h2 className="text-4xl md:text-6xl font-headline font-bold text-primary mb-10 leading-[1.1]">
              El arte de la navaja y el detalle.
            </h2>
            <div className="space-y-6 text-on-surface-variant font-body leading-relaxed text-lg">
              <p>En Barbería Cris, no solo cortamos el cabello; esculpimos identidades. Cada cliente que cruza nuestro umbral es tratado con la reverencia que merece la tradición del aseo masculino.</p>
              <p>Fundada por Crisóstomo en el corazón de la ciudad, nuestra misión ha sido siempre fusionar las técnicas ancestrales con las tendencias más vanguardistas.</p>
            </div>
            <div className="mt-16 flex items-center gap-6 pt-10 border-t border-outline">
              <div className="flex -space-x-4">
                <img src={IMAGES.barber1} alt="Barbero Cris" className="w-16 h-16 rounded-full border-4 border-white object-cover shadow-md" />
                <img src={IMAGES.barber2} alt="Barbero Mateo" className="w-16 h-16 rounded-full border-4 border-white object-cover shadow-md" />
              </div>
              <div>
                <p className="font-headline font-bold text-primary text-xl">Cris & Mateo</p>
                <p className="text-sm text-on-surface-variant uppercase tracking-widest font-bold">Maestros Barberos</p>
              </div>
            </div>
          </div>
          <div className="lg:col-span-7 relative">
            <div className="relative aspect-[4/5] overflow-hidden shadow-2xl">
              <img src={IMAGES.about} alt="Herramientas de barbería" className="w-full h-full object-cover" />
            </div>
            <div className="absolute -bottom-10 -left-10 bg-primary p-10 text-on-primary shadow-2xl hidden md:block border-l-4 border-white/20">
              <p className="text-5xl font-headline font-bold mb-1">30+</p>
              <p className="text-xs uppercase tracking-[0.3em] font-bold opacity-60">Años de maestría</p>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section id="galeria" className="py-32 bg-surface">
        <div className="px-6 mb-20 max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
            <div>
              <span className="text-on-surface-variant font-label text-xs uppercase tracking-widest mb-4 block font-bold">Portafolio</span>
              <h2 className="text-5xl md:text-7xl font-headline font-bold text-primary">Legado Visual</h2>
            </div>
            <div className="flex gap-4">
              <button className="p-5 border-2 border-primary rounded-full hover:bg-primary hover:text-white transition-all">
                <ArrowLeft className="w-6 h-6" />
              </button>
              <button className="p-5 border-2 border-primary rounded-full hover:bg-primary hover:text-white transition-all">
                <ArrowRight className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
        <div className="flex overflow-x-auto no-scrollbar gap-8 px-6 snap-x pb-12">
          {[
            { img: IMAGES.gallery1, title: "Executive Fade", tag: "Moderno" },
            { img: IMAGES.gallery2, title: "Perfilado Ritual", tag: "Cuidado" },
            { img: IMAGES.gallery3, title: "The Classic Gentleman", tag: "Tradición" }
          ].map((item, idx) => (
            <div key={idx} className="flex-none w-80 md:w-[500px] snap-center">
              <div className="aspect-[4/5] bg-white overflow-hidden relative group border border-outline">
                <img src={item.img} alt={item.title} className="w-full h-full object-cover transition-all duration-700 group-hover:scale-105" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary/90 to-transparent p-10 translate-y-full group-hover:translate-y-0 transition-transform duration-500">
                  <p className="text-white/60 text-xs uppercase tracking-widest mb-2 font-bold">{item.tag}</p>
                  <h3 className="text-white text-2xl font-headline font-bold">{item.title}</h3>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Booking Section */}
      <section id="reserva" className="py-32 px-6 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-24">
          <div>
            <span className="text-on-surface-variant font-label text-xs uppercase tracking-widest mb-4 block font-bold">Citas</span>
            <h2 className="text-5xl md:text-7xl font-headline font-bold text-primary mb-10">Agenda tu Sesión</h2>
            <p className="text-on-surface-variant mb-16 text-xl leading-relaxed">Selecciona un horario disponible y permítenos transformar tu imagen con la precisión que nos caracteriza.</p>
            <div className="space-y-12">
              <div className="flex items-start gap-6">
                <CheckCircle2 className="text-primary w-8 h-8 mt-1" />
                <div>
                  <p className="font-headline font-bold text-primary text-xl">Confirmación Digital</p>
                  <p className="text-on-surface-variant">Recibe un recordatorio automático vía SMS.</p>
                </div>
              </div>
              <div className="flex items-start gap-6">
                <CalendarIcon className="text-primary w-8 h-8 mt-1" />
                <div>
                  <p className="font-headline font-bold text-primary text-xl">Política de Respeto</p>
                  <p className="text-on-surface-variant">Cancelaciones sin cargo hasta 24 horas antes.</p>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-surface p-8 md:p-16 border border-outline shadow-sm">
            <form className="space-y-10" onSubmit={handleBookingSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div>
                  <label className="block text-xs uppercase tracking-[0.2em] text-on-surface-variant mb-4 font-bold">Nombre</label>
                  <input 
                    required
                    className="w-full bg-transparent border-b-2 border-outline focus:border-primary focus:ring-0 transition-all text-on-surface py-3 outline-none" 
                    placeholder="Tu nombre completo" 
                    type="text" 
                    value={bookingData.name}
                    onChange={(e) => setBookingData({...bookingData, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.2em] text-on-surface-variant mb-4 font-bold">Teléfono</label>
                  <input 
                    required
                    className="w-full bg-transparent border-b-2 border-outline focus:border-primary focus:ring-0 transition-all text-on-surface py-3 outline-none" 
                    placeholder="+34" 
                    type="tel" 
                    value={bookingData.phone}
                    onChange={(e) => setBookingData({...bookingData, phone: e.target.value})}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div>
                  <label className="block text-xs uppercase tracking-[0.2em] text-on-surface-variant mb-4 font-bold">Servicio</label>
                  <select 
                    className="w-full bg-transparent border-b-2 border-outline focus:border-primary focus:ring-0 transition-all text-on-surface py-3 outline-none appearance-none"
                    value={bookingData.service}
                    onChange={(e) => setBookingData({...bookingData, service: e.target.value})}
                  >
                    <option>Corte de Cabello</option>
                    <option>Barba Ritual</option>
                    <option>Servicio Completo</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.2em] text-on-surface-variant mb-4 font-bold">Fecha</label>
                  <input 
                    required
                    className="w-full bg-transparent border-b-2 border-outline focus:border-primary focus:ring-0 transition-all text-on-surface py-3 outline-none" 
                    type="date" 
                    value={bookingData.date}
                    onChange={(e) => setBookingData({...bookingData, date: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.2em] text-on-surface-variant mb-4 font-bold">Horario</label>
                <select 
                  className="w-full bg-transparent border-b-2 border-outline focus:border-primary focus:ring-0 transition-all text-on-surface py-3 outline-none appearance-none"
                  value={bookingData.time}
                  onChange={(e) => setBookingData({...bookingData, time: e.target.value})}
                >
                  {["09:00", "10:00", "11:00", "12:00", "17:00", "18:00", "19:00"].map(time => {
                    const isTaken = existingAppointments.some(apt => {
                      const aptDate = apt.date.toDate();
                      const [year, month, day] = bookingData.date.split("-").map(Number);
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
              
              {bookingStatus === "success" && (
                <p className="text-green-600 font-bold text-center">¡Cita reservada con éxito!</p>
              )}
              {bookingStatus === "error" && (
                <p className="text-red-600 font-bold text-center">Error al reservar. Inténtalo de nuevo.</p>
              )}
              {bookingStatus === "taken" && (
                <p className="text-amber-600 font-bold text-center">Este horario ya está reservado. Por favor elige otro.</p>
              )}

              <button 
                disabled={isBooking}
                className="w-full bg-primary text-on-primary font-bold py-6 hover:bg-on-surface-variant transition-all uppercase text-sm tracking-[0.3em] mt-8 shadow-lg disabled:opacity-50"
              >
                {isBooking ? "Reservando..." : "Confirmar Reserva"}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Location Section */}
      <section id="ubicacion" className="py-32 bg-surface">
        <div className="px-6 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-24 items-center">
            <div>
              <span className="text-on-surface-variant font-label text-xs uppercase tracking-widest mb-4 block font-bold">Ubicación</span>
              <h2 className="text-5xl font-headline font-bold text-primary mb-12">Visítanos</h2>
              <ul className="space-y-10">
                <li className="flex gap-6">
                  <MapPin className="text-primary w-6 h-6 mt-1" />
                  <span className="text-on-surface-variant text-lg">Calle Principal 123, Centro<br />Madrid, CP 28001</span>
                </li>
                <li className="flex gap-6">
                  <Phone className="text-primary w-6 h-6 mt-1" />
                  <span className="text-on-surface-variant text-lg">+34 912 345 678</span>
                </li>
                <li className="flex gap-6">
                  <Clock className="text-primary w-6 h-6 mt-1" />
                  <div className="text-on-surface-variant text-lg">
                    <p className="font-bold text-primary">Lun — Sáb</p>
                    <p>09:00 - 20:00</p>
                    <p className="text-xs text-red-500 mt-2 font-bold italic">Domingos Cerrado</p>
                  </div>
                </li>
              </ul>
            </div>
            <div className="lg:col-span-2 relative h-[500px] overflow-hidden shadow-xl">
              <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d12149.337096734107!2d-3.703790!3d40.416775!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xd422997800a3c81%3A0xc430dec5030ca06a!2sMadrid!5e0!3m2!1sen!2ses!4v1710000000000!5m2!1sen!2ses"
                className="absolute inset-0 w-full h-full border-0 grayscale brightness-90 contrast-125"
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary text-on-primary w-full py-20 px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 items-start max-w-7xl mx-auto">
          <div className="md:col-span-2">
            <img src={IMAGES.logo} alt="Barbería Cris Logo" className="h-12 w-auto object-contain brightness-0 invert mb-8" />
            <p className="text-white/60 text-base font-body max-w-md leading-relaxed">
              Elevando el estándar del cuidado masculino desde 1992. Un espacio donde el tiempo se detiene y la tradición se encuentra con la excelencia.
            </p>
            <div className="flex space-x-6 mt-10">
              <a href="#" className="hover:text-white/80 transition-colors"><Instagram /></a>
              <a href="#" className="hover:text-white/80 transition-colors"><Facebook /></a>
            </div>
          </div>
          <div>
            <span className="text-white/40 font-label text-xs uppercase tracking-[0.2em] mb-8 block font-bold">Menú</span>
            <ul className="space-y-4">
              <li><a href="#quienes-somos" className="text-white/60 hover:text-white transition-colors uppercase text-xs tracking-widest">Nosotros</a></li>
              <li><a href="#galeria" className="text-white/60 hover:text-white transition-colors uppercase text-xs tracking-widest">Estilos</a></li>
              <li><a href="#reserva" className="text-white/60 hover:text-white transition-colors uppercase text-xs tracking-widest">Reserva</a></li>
              <li><a href="#ubicacion" className="text-white/60 hover:text-white transition-colors uppercase text-xs tracking-widest">Contacto</a></li>
            </ul>
          </div>
          <div>
            <span className="text-white/40 font-label text-xs uppercase tracking-[0.2em] mb-8 block font-bold">Legal</span>
            <ul className="space-y-4">
              <li><a href="#" className="text-white/60 hover:text-white transition-colors uppercase text-xs tracking-widest">Privacidad</a></li>
              <li><a href="#" className="text-white/60 hover:text-white transition-colors uppercase text-xs tracking-widest">Términos</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-24 pt-10 border-t border-white/10 text-center">
          <p className="text-white/30 text-[10px] uppercase tracking-[0.3em]">© 2026 Legacy & Lather - Barbería Cris. Tradición que se siente.</p>
        </div>
      </footer>
    </div>
  );
}
