'use client';

import Link from 'next/link';
import { Shield, AlertTriangle, Map, Phone, Bell, Heart, ArrowRight, MapPin, Clock, Users, Zap, ChevronRight } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#fafafa]">
      {/* Nav — minimal */}
      <nav className="fixed top-0 w-full bg-white dark:bg-[#1e2030]/60 backdrop-blur-xl z-50 border-b border-black/5">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-navy-900 rounded-lg flex items-center justify-center">
              <Shield className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-semibold text-[15px] tracking-tight">SafeSphere</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/login" className="text-[13px] text-gray-500 dark:text-gray-400 hover:text-black px-3 py-1.5 rounded-lg transition-colors">Log in</Link>
            <Link href="/signup" className="text-[13px] font-medium bg-navy-900 text-white px-4 py-1.5 rounded-lg hover:bg-black transition-colors">Sign up</Link>
          </div>
        </div>
      </nav>

      {/* Hero — split layout */}
      <section className="pt-24 pb-6 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center min-h-[70vh]">
          {/* Left text */}
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-navy-900 dark:text-white/50 mb-6">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
              Neighbourhood safety platform
            </div>
            <h1 className="text-[3.2rem] leading-[1.08] font-extrabold text-navy-900 dark:text-white tracking-tight mb-5">
              Know what&rsquo;s happening<br />
              <span className="text-gray-400">before it reaches you.</span>
            </h1>
            <p className="text-[15px] text-gray-500 dark:text-gray-400 leading-relaxed max-w-md mb-8">
              Residents report incidents. Alerts go out instantly. Volunteers respond.
              Emergency services are one tap away. All in one place for your neighbourhood.
            </p>
            <div className="flex items-center gap-3 mb-10">
              <Link href="/signup" className="bg-navy-900 text-white text-[13px] font-medium px-6 py-3 rounded-xl hover:bg-black transition-colors inline-flex items-center gap-2">
                Get started <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link href="/login" className="text-[13px] font-medium text-gray-500 dark:text-gray-400 px-5 py-3 rounded-xl border border-gray-200 dark:border-white/10 hover:border-gray-300 transition-colors">
                I have an account
              </Link>
            </div>
            {/* Mini stats */}
            <div className="flex items-center gap-8">
              {[
                { val: '<1s', lab: 'alert time' },
                { val: '5km', lab: 'service radius' },
                { val: '24/7', lab: 'live monitoring' },
              ].map((s) => (
                <div key={s.lab}>
                  <p className="text-xl font-bold text-navy-900 dark:text-white">{s.val}</p>
                  <p className="text-[11px] text-gray-400">{s.lab}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right — mock app preview */}
          <div className="relative hidden lg:block">
            <div className="bg-white dark:bg-[#1e2030] rounded-3xl shadow-2xl shadow-black/5 border border-gray-100 dark:border-white/5 p-6 max-w-md ml-auto">
              {/* Fake dashboard header */}
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 bg-navy-900 rounded-xl flex items-center justify-center">
                  <Shield className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">SafeSphere Dashboard</p>
                  <p className="text-[10px] text-gray-400">Your neighbourhood at a glance</p>
                </div>
              </div>
              {/* Fake stat row */}
              <div className="grid grid-cols-3 gap-3 mb-5">
                {[
                  { v: '12', l: 'Active', c: 'bg-red-50 text-red-600' },
                  { v: '89', l: 'Resolved', c: 'bg-green-50 text-green-600' },
                  { v: '1.2K', l: 'Alerted', c: 'bg-blue-50 text-blue-600' },
                ].map((s) => (
                  <div key={s.l} className={`${s.c} rounded-xl p-3 text-center`}>
                    <p className="text-lg font-bold">{s.v}</p>
                    <p className="text-[10px] opacity-70">{s.l}</p>
                  </div>
                ))}
              </div>
              {/* Fake incident list */}
              <div className="space-y-2.5">
                {[
                  { icon: '🔥', title: 'Fire reported', loc: 'Sector 15, Green Park', time: '2 min ago', sev: 'bg-red-500' },
                  { icon: '🚗', title: 'Road accident', loc: 'MG Road, Metro Pillar 45', time: '18 min ago', sev: 'bg-amber-500' },
                  { icon: '🏥', title: 'Medical emergency', loc: 'Sector 10, Community Center', time: '1 hr ago', sev: 'bg-blue-500' },
                ].map((i) => (
                  <div key={i.title} className="flex items-center gap-3 p-2.5 rounded-xl bg-gray-50 dark:bg-[#13151f]/80">
                    <span className="text-lg">{i.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 truncate">{i.title}</p>
                      <p className="text-[10px] text-gray-400 flex items-center gap-1"><MapPin className="w-2.5 h-2.5" />{i.loc}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-gray-400">{i.time}</span>
                      <div className={`w-2 h-2 rounded-full ${i.sev}`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {/* Floating alert card */}
            <div className="absolute -left-6 top-16 bg-white dark:bg-[#1e2030] rounded-2xl shadow-xl shadow-black/5 border border-gray-100 dark:border-white/5 p-4 w-56 animate-bounce" style={{ animationDuration: '3s' }}>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 bg-red-100 rounded-lg flex items-center justify-center"><Bell className="w-3 h-3 text-red-500" /></div>
                <p className="text-[11px] font-semibold text-gray-900 dark:text-gray-100">New Alert</p>
              </div>
              <p className="text-[10px] text-gray-500 dark:text-gray-400">Fire reported near your area. 126 residents alerted.</p>
            </div>
            {/* Floating volunteer card */}
            <div className="absolute -right-4 bottom-8 bg-white dark:bg-[#1e2030] rounded-2xl shadow-xl shadow-black/5 border border-gray-100 dark:border-white/5 p-3 w-48">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 bg-pink-100 rounded-full flex items-center justify-center"><Heart className="w-3.5 h-3.5 text-pink-500" /></div>
                <div>
                  <p className="text-[11px] font-semibold">Dr. Nisha</p>
                  <p className="text-[9px] text-gray-400">Volunteer · 200m away</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What it does — horizontal scroll cards */}
      <section className="py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-3">What you can do</p>
          <h2 className="text-2xl font-bold text-navy-900 dark:text-white mb-8">Six tools, one platform.</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { icon: AlertTriangle, label: 'Report', desc: 'File an incident in under 30 seconds with type, severity and GPS location.', color: 'border-l-red-400' },
              { icon: Bell, label: 'Get alerted', desc: 'WebSocket push notifications the moment something happens near you.', color: 'border-l-amber-400' },
              { icon: Map, label: 'See the map', desc: 'Every incident plotted on a live Leaflet map with colour-coded markers.', color: 'border-l-blue-400' },
              { icon: Phone, label: 'Call for help', desc: 'Nearby police, fire, hospitals found via GPS. One-tap emergency dialling.', color: 'border-l-green-400' },
              { icon: Heart, label: 'Volunteer', desc: 'Register your skills. Be discoverable when your neighbour needs a doctor or a driver.', color: 'border-l-pink-400' },
              { icon: Users, label: 'Coordinate', desc: 'Community feed for updates, discussion and mutual aid during incidents.', color: 'border-l-purple-400' },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.label} className={`bg-white dark:bg-[#1e2030] rounded-xl p-5 border border-gray-100 dark:border-white/5 border-l-4 ${f.color} hover:shadow-md transition-shadow`}>
                  <Icon className="w-5 h-5 text-gray-400 mb-3" />
                  <h3 className="text-sm font-bold text-navy-900 dark:text-white mb-1">{f.label}</h3>
                  <p className="text-[13px] text-gray-500 dark:text-gray-400 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works — numbered steps */}
      <section className="py-16 px-6 bg-navy-900">
        <div className="max-w-4xl mx-auto">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-500 dark:text-gray-400 mb-3">How it works</p>
          <h2 className="text-2xl font-bold text-white mb-10">Incident to response in seconds.</h2>
          <div className="space-y-6">
            {[
              { n: '1', title: 'Someone spots trouble', desc: 'A resident opens SafeSphere, picks the incident type, drops a pin or uses GPS, and hits submit.' },
              { n: '2', title: 'The neighbourhood knows instantly', desc: 'Every connected user gets a push notification. The live map updates. A timeline starts tracking the response.' },
              { n: '3', title: 'Help arrives faster', desc: 'Nearby volunteers see the alert. Emergency services are one tap away. The admin can verify and escalate.' },
            ].map((s) => (
              <div key={s.n} className="flex gap-5 items-start">
                <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#1e2030]/10 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">{s.n}</div>
                <div>
                  <h3 className="text-[15px] font-semibold text-white mb-1">{s.title}</h3>
                  <p className="text-sm text-gray-400 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech */}
      <section className="py-14 px-6 border-b border-gray-100 dark:border-white/5">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-1">Built with</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">MERN Stack · Socket.IO · Leaflet · Tailwind CSS</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {['MongoDB', 'Express', 'React', 'Node.js', 'Socket.IO', 'Leaflet'].map((t) => (
              <span key={t} className="px-3 py-1 bg-gray-100 dark:bg-white/5 rounded-lg text-[11px] font-medium text-gray-600 dark:text-gray-400">{t}</span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-navy-900 dark:text-white mb-3">Start protecting your neighbourhood.</h2>
          <p className="text-gray-500 dark:text-gray-400 text-[15px] mb-8">Free to use. Takes 30 seconds to sign up.</p>
          <Link href="/signup" className="bg-navy-900 text-white text-sm font-medium px-8 py-3.5 rounded-xl hover:bg-black transition-colors inline-flex items-center gap-2">
            Create your account <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 px-6 border-t border-gray-100 dark:border-white/5">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-[12px] text-gray-400">
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 bg-navy-900 rounded flex items-center justify-center">
              <Shield className="w-2.5 h-2.5 text-white" />
            </div>
            SafeSphere © 2026
          </div>
          <span>Chitkara University · B.E. CSE · Project Group 70</span>
        </div>
      </footer>
    </div>
  );
}
