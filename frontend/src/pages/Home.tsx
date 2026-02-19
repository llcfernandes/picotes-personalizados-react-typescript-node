import React from 'react'
import { Link } from 'react-router-dom'
import { Sparkles, Heart, Package, MessageCircle, Star, ArrowRight } from 'lucide-react'
import { openWhatsApp } from '../utils/whatsapp'
import { useAuth } from '../contexts/AuthContext'

const features = [
  { icon: <Heart className="text-rose-500" size={22} />, title: 'Feito com amor', desc: 'Cada item é criado com carinho e atenção aos detalhes.' },
  { icon: <Sparkles className="text-pink-500" size={22} />, title: 'Personalizado', desc: 'Seu sonho vira realidade. Topos, lembrancinhas e muito mais.' },
  { icon: <Package className="text-rose-400" size={22} />, title: 'Sob encomenda', desc: 'Produção exclusiva para o seu evento especial.' },
]

export const Home = () => {
  const { isAuthenticated, user } = useAuth()

  return (
    <div className="min-h-screen">
      {/* ─── HERO ─────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        {/* Gradiente decorativo de fundo */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-rose-200/30 dark:bg-rose-900/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-pink-200/30 dark:bg-pink-900/20 rounded-full blur-3xl" />
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 text-center">
          {/* Badge de apresentação */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 text-sm font-medium mb-8 animate-fade-in">
            <Sparkles size={14} />
            Topos de bolo personalizados
            <Sparkles size={14} />
          </div>

          <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 dark:text-rose-50 mb-6 leading-tight animate-slide-up">
            Momentos únicos{' '}
            <span className="text-gradient italic">merecem</span>
            <br />detalhes únicos
          </h1>

          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed animate-slide-up">
            Criamos peças personalizadas que transformam festas em memórias inesquecíveis.
            Do topo de bolo aos itens de decoração, tudo feito especialmente para você.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up">
            <button onClick={() => openWhatsApp()}
              className="btn-primary flex items-center justify-center gap-2 text-base px-8 py-3.5">
              <MessageCircle size={20} />
              Fazer Pedido pelo WhatsApp
            </button>
            {isAuthenticated ? (
              <Link to={user?.role === 'admin' ? '/admin' : '/meus-pedidos'}
                className="btn-secondary flex items-center justify-center gap-2 text-base px-8 py-3.5">
                {user?.role === 'admin' ? 'Painel Admin' : 'Meus Pedidos'}
                <ArrowRight size={18} />
              </Link>
            ) : (
              <Link to="/cadastro"
                className="btn-secondary flex items-center justify-center gap-2 text-base px-8 py-3.5">
                Criar conta
                <ArrowRight size={18} />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* ─── FEATURES ──────────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {features.map((f, i) => (
            <div key={i} className="card p-6 text-center hover:shadow-card-hover transition-all duration-300 group animate-slide-up"
              style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-900/20 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                {f.icon}
              </div>
              <h3 className="font-display font-semibold text-gray-900 dark:text-rose-50 mb-2">{f.title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* Testemunhos / Avaliações */}
        <div className="text-center mb-10">
          <h2 className="font-display text-3xl font-bold text-gray-900 dark:text-rose-50 mb-3">
            Feitos com <span className="text-gradient italic">carinho</span>
          </h2>
          <p className="text-gray-500 dark:text-gray-400">Clientes satisfeitas em toda festa especial</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { name: 'Ana Lima', text: 'Ficou lindo! O topo de bolo superou todas as expectativas!', rating: 5 },
            { name: 'Carla Santos', text: 'Atendimento incrível, produto perfeito e entregou antes do prazo!', rating: 5 },
            { name: 'Juliana M.', text: 'Recomendo de olhos fechados. Qualidade e capricho em cada detalhe.', rating: 5 },
          ].map((t, i) => (
            <div key={i} className="card p-5 animate-slide-up" style={{ animationDelay: `${0.3 + i * 0.1}s` }}>
              <div className="flex gap-0.5 mb-3">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <Star key={j} size={14} className="text-amber-400 fill-amber-400" />
                ))}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 italic mb-3">"{t.text}"</p>
              <p className="text-xs font-semibold text-rose-500">{t.name}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── CTA FINAL ─────────────────────────────────────────────────── */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="card p-10 text-center bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-900/20 dark:to-pink-900/20">
          <h2 className="font-display text-3xl font-bold text-gray-900 dark:text-rose-50 mb-3">
            Pronta para fazer seu pedido?
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mb-8">
            Entre em contato pelo WhatsApp e vamos criar algo especial juntas!
          </p>
          <button onClick={() => openWhatsApp()}
            className="btn-primary flex items-center gap-2 mx-auto text-base px-8 py-3.5">
            <MessageCircle size={20} />
            Falar com a Roberta
          </button>
        </div>
      </section>
    </div>
  )
}
