'use client';

import React, { useEffect, useState } from 'react';
import { SignupForm } from '@/features/auth/components/SignupForm';
import { motion } from 'framer-motion';

export default function SignupPage() {
  const [particles, setParticles] = useState<{ x: string, y: string, duration: number, delay: number }[]>([]);

  useEffect(() => {
    const newParticles = [...Array(20)].map(() => ({
      x: Math.random() * 100 + '%',
      y: Math.random() * 100 + '%',
      duration: Math.random() * 10 + 10,
      delay: Math.random() * 20
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6 relative overflow-hidden">
      {/* Ambience */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(217,70,239,0.1)_0%,rgba(0,0,0,1)_100%)] z-0" />
      <div className="absolute top-0 left-0 w-full h-1 bg-magenta-500/20 shadow-[0_0_20px_rgba(217,70,239,0.5)] z-10" />

      {/* Floating Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {particles.map((p, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-magenta-500/20 rounded-full"
            initial={{
              x: p.x,
              y: p.y,
              opacity: 0
            }}
            animate={{
              y: [null, '-20%', '120%'],
              opacity: [0, 1, 0]
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              ease: "linear",
              delay: p.delay
            }}
          />
        ))}
      </div>

      <SignupForm />
    </div>
  )
}

