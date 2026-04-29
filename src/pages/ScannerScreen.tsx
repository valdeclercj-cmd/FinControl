import React, { useState, useRef } from 'react';
import { Camera, RefreshCw, CheckCircle2, ChevronLeft, Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { scanInvoice } from '../services/ocrService';
import { formatCurrency } from '../lib/utils';
import { motion } from 'motion/react';

export default function ScannerScreen() {
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<{ amount: number; text: string } | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(file);

      setScanning(true);
      try {
        const res = await scanInvoice(file);
        setResult(res);
      } catch (err) {
        console.error("OCR Error:", err);
      } finally {
        setScanning(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#1A1A1A] text-white flex flex-col p-6 pt-safe">
      <header className="flex items-center justify-between mb-12 mt-6">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2">
          <ChevronLeft size={32} />
        </button>
        <h1 className="text-xl font-bold tracking-tighter">Scanner de Boletos</h1>
        <div className="w-10" />
      </header>

      <div className="flex-1 flex flex-col items-center justify-center relative">
        <div className="w-full aspect-[3/4] border-2 border-white/10 rounded-[40px] overflow-hidden relative bg-white/5 border-dashed flex items-center justify-center">
          {preview ? (
            <img src={preview} alt="Preview" className="w-full h-full object-cover opacity-80" />
          ) : (
            <div className="flex flex-col items-center justify-center space-y-4">
              <Camera size={48} className="text-white/20" />
              <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest text-center px-8">Aponte a câmera para o código de barras ou linha digitável</p>
            </div>
          )}

          {scanning && (
            <motion.div 
               animate={{ y: [0, 400, 0] }}
               transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
               className="absolute top-0 left-0 right-0 h-1 bg-primary shadow-[0_0_25px_rgba(131,10,209,1)] z-10" 
            />
          )}

          {/* Corner highlights for scanner feel */}
          <div className="absolute top-8 left-8 w-8 h-8 border-t-4 border-l-4 border-white/20 rounded-tl-xl" />
          <div className="absolute top-8 right-8 w-8 h-8 border-t-4 border-r-4 border-white/20 rounded-tr-xl" />
          <div className="absolute bottom-8 left-8 w-8 h-8 border-b-4 border-l-4 border-white/20 rounded-bl-xl" />
          <div className="absolute bottom-8 right-8 w-8 h-8 border-b-4 border-r-4 border-white/20 rounded-br-xl" />
        </div>

        {result && (
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="mt-8 bg-white text-text-main p-8 rounded-[32px] w-full shadow-2xl"
          >
            <div className="flex items-center space-x-2 text-success mb-2">
              <CheckCircle2 size={20} />
              <span className="text-[10px] font-bold uppercase tracking-widest">Valor Detectado</span>
            </div>
            <div className="text-4xl font-black mb-6 tracking-tighter">{formatCurrency(result.amount)}</div>
            <p className="text-[10px] text-text-sub font-mono mb-8 truncate opacity-60 leading-relaxed">{result.text.slice(0, 100)}...</p>
            <button 
              className="w-full bg-primary text-white py-5 rounded-2xl font-bold active:scale-95 transition-transform shadow-xl shadow-primary/20"
              onClick={() => navigate('/dashboard')}
            >
              Confirmar & Pagar
            </button>
          </motion.div>
        )}
      </div>

      <div className="mt-8 flex justify-center space-x-8 pb-12">
        <motion.button 
          whileTap={{ scale: 0.9 }}
          onClick={() => fileInputRef.current?.click()}
          className="bg-white/10 w-20 h-20 rounded-full backdrop-blur-md flex items-center justify-center border border-white/10"
        >
          <Upload size={28} />
        </motion.button>
        
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={handleFileChange} 
        />
      </div>
    </div>
  );
}
