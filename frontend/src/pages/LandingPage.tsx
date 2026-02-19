import React from "react";
import { Link } from "react-router-dom";
import { Star, Package, Heart, Sparkles } from "lucide-react";

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden py-20 px-4">
        <div className="absolute inset-0 bg-gradient-to-br from-rose-50 via-white to-pink-50 dark:from-gray-900 dark:via-gray-900 dark:to-rose-950/20" />
        <div className="absolute top-10 right-10 w-72 h-72 bg-rose-200/30 dark:bg-rose-900/20 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-10 w-48 h-48 bg-pink-200/30 dark:bg-pink-900/20 rounded-full blur-2xl" />

        <div className="relative max-w-4xl mx-auto text-center">
          <div className="text-6xl mb-6 animate-float">🌸</div>
          <h1 className="font-display text-5xl md:text-6xl font-bold mb-6">
            <span className="text-gradient">Picotes</span>
            <br />
            <span className="text-gray-800 dark:text-white">Personalizados</span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto leading-relaxed">
            Topos de bolo e itens personalizados para tornar sua festa
            ainda mais especial e inesquecivel. ✨
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-primary text-base px-8 py-4">
              Criar minha conta
            </Link>
            <a href="https://wa.me/5511999999999" target="_blank" rel="noreferrer"
              className="btn-secondary text-base px-8 py-4 flex items-center justify-center gap-2">
              <span>💬</span> Falar no WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 max-w-5xl mx-auto">
        <h2 className="font-display text-3xl font-bold text-center text-gray-800 dark:text-white mb-12">
          Por que nos escolher?
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: <Star className="text-rose-500" size={28} />, title: "Qualidade Premium", desc: "Cada peca e feita com cuidado e dedicacao especial para sua festa." },
            { icon: <Package className="text-rose-500" size={28} />, title: "100% Personalizado", desc: "Criamos exatamente o que voce imagina, do jeito que voce quer." },
            { icon: <Heart className="text-rose-500" size={28} />, title: "Feito com Amor", desc: "Cada detalhe e pensado para tornar sua festa unica e especial." },
          ].map((f, i) => (
            <div key={i} className="card-glass rounded-2xl p-6 text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
              <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-900/30 flex items-center justify-center mx-auto mb-4">
                {f.icon}
              </div>
              <h3 className="font-semibold text-gray-800 dark:text-white mb-2">{f.title}</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Products */}
      <section className="py-16 px-4 bg-rose-50/50 dark:bg-rose-950/10">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-display text-3xl font-bold text-center text-gray-800 dark:text-white mb-4">
            Nossos Produtos
          </h2>
          <p className="text-center text-gray-500 dark:text-gray-400 mb-10">Tudo feito sob encomenda, com amor</p>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
            {["Topos de Bolo", "Lembrancinhas", "Convites", "Decoracoes"].map((p, i) => (
              <div key={i} className="card-glass rounded-2xl p-5 text-center hover:shadow-md transition-all">
                <div className="text-3xl mb-3">{"🎂🎁💌🎀"[i]}</div>
                <p className="font-medium text-gray-800 dark:text-white">{p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 text-center">
        <div className="max-w-2xl mx-auto card-glass rounded-3xl p-10">
          <Sparkles className="text-rose-400 mx-auto mb-4" size={36} />
          <h2 className="font-display text-3xl font-bold text-gray-800 dark:text-white mb-4">
            Pronta para pedir?
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            Crie sua conta e acompanhe seus pedidos em tempo real.
          </p>
          <Link to="/register" className="btn-primary text-base px-8 py-4 inline-block">
            Comecar agora 🌸
          </Link>
        </div>
      </section>
    </div>
  );
};
