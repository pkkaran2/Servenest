import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Mail, 
  Phone, 
  MapPin, 
  MessageSquare, 
  Clock, 
  Send, 
  CheckCircle2, 
  AlertCircle,
  Headset,
  ArrowRight,
  Globe
} from 'lucide-react';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMsg('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setStatus('success');
        setFormData({ name: '', email: '', subject: '', message: '' });
      } else {
        setStatus('error');
        setErrorMsg(data.message || 'Something went wrong. Please try again.');
      }
    } catch (error) {
      console.error('Contact form error:', error);
      setStatus('error');
      setErrorMsg('Failed to connect to the server. Please check your connection.');
    }
  };

  const contactInfo = [
    {
      icon: <Phone className="text-orange-500" size={24} />,
      title: "Call Us",
      details: "+91 98765 43210",
      subDetails: "Mon-Sun, 9:00 AM - 10:00 PM",
      color: "bg-orange-500/10"
    },
    {
      icon: <Mail className="text-blue-500" size={24} />,
      title: "Email Us",
      details: "support@servenest.com",
      subDetails: "We reply within 24 hours",
      color: "bg-blue-500/10"
    },
    {
      icon: <MapPin className="text-emerald-500" size={24} />,
      title: "Visit Us",
      details: "Patia, Bhubaneswar",
      subDetails: "Odisha, India 751024",
      color: "bg-emerald-500/10"
    },
    {
      icon: <Headset className="text-purple-500" size={24} />,
      title: "Live Support",
      details: "Available on App",
      subDetails: "Instant help for active orders",
      color: "bg-purple-500/10"
    }
  ];

  const faqs = [
    {
      q: "How can I track my order?",
      a: "You can track your order in real-time from the 'Your Orders' section in your profile."
    },
    {
      q: "What are the delivery charges?",
      a: "Delivery charges depend on your distance from the restaurant. You can see the exact amount at checkout."
    },
    {
      q: "Can I cancel my order?",
      a: "Orders can be cancelled within 2 minutes of placement. After that, the kitchen starts preparing your food."
    }
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-white pt-24 pb-20 overflow-hidden relative">
      {/* Background Glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-orange-600/10 rounded-full blur-[120px] -z-10"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] -z-10"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <div className="text-center mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center space-x-2 bg-white/5 border border-white/10 px-4 py-2 rounded-full mb-6"
          >
            <Globe size={16} className="text-orange-500" />
            <span className="text-xs font-black uppercase tracking-widest">Global Support Center</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-black tracking-tighter mb-6"
          >
            We're Here to <span className="text-orange-500">Serve</span> You
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-gray-400 text-lg max-w-2xl mx-auto font-medium"
          >
            Have a question, feedback, or just want to say hi? Our team is ready to help you with anything you need.
          </motion.p>
        </div>

        <div className="grid lg:grid-cols-3 gap-12">
          {/* Contact Info Cards */}
          <div className="lg:col-span-1 space-y-6">
            {contactInfo.map((info, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white/5 border border-white/10 p-6 rounded-3xl hover:bg-white/10 transition-all group cursor-default"
              >
                <div className="flex items-center space-x-4">
                  <div className={`w-14 h-14 ${info.color} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    {info.icon}
                  </div>
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-wider text-gray-500 mb-1">{info.title}</h3>
                    <p className="text-lg font-black">{info.details}</p>
                    <p className="text-xs font-bold text-gray-400 mt-1">{info.subDetails}</p>
                  </div>
                </div>
              </motion.div>
            ))}

            {/* Support Hours Card */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="bg-gradient-to-br from-orange-600 to-orange-700 p-8 rounded-3xl shadow-2xl shadow-orange-900/20"
            >
              <div className="flex items-center space-x-3 mb-4">
                <Clock size={24} className="text-white" />
                <h3 className="text-xl font-black">Support Hours</h3>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center border-b border-white/20 pb-2">
                  <span className="font-bold">Monday - Friday</span>
                  <span className="font-black">9 AM - 10 PM</span>
                </div>
                <div className="flex justify-between items-center border-b border-white/20 pb-2">
                  <span className="font-bold">Saturday</span>
                  <span className="font-black">10 AM - 9 PM</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-bold">Sunday</span>
                  <span className="font-black">10 AM - 8 PM</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white/5 border border-white/10 p-8 md:p-12 rounded-[3rem] relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-orange-600/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
              
              <div className="relative z-10">
                <div className="flex items-center space-x-3 mb-8">
                  <MessageSquare size={32} className="text-orange-500" />
                  <h2 className="text-3xl font-black tracking-tighter">Send us a Message</h2>
                </div>

                {status === 'success' ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-12"
                  >
                    <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                      <CheckCircle2 size={40} className="text-emerald-500" />
                    </div>
                    <h3 className="text-2xl font-black mb-4">Message Sent Successfully!</h3>
                    <p className="text-gray-400 font-medium mb-8">
                      Thank you for reaching out. Our team will get back to you shortly.
                    </p>
                    <button 
                      onClick={() => setStatus('idle')}
                      className="bg-white/10 hover:bg-white/20 text-white px-8 py-4 rounded-2xl font-black transition-all"
                    >
                      Send Another Message
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-gray-500 ml-1">Full Name</label>
                        <input 
                          required
                          type="text" 
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="John Doe"
                          className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-orange-500 outline-none transition-all font-bold"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-gray-500 ml-1">Email Address</label>
                        <input 
                          required
                          type="email" 
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="john@example.com"
                          className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-orange-500 outline-none transition-all font-bold"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-gray-500 ml-1">Subject</label>
                      <input 
                        required
                        type="text" 
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        placeholder="How can we help?"
                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-orange-500 outline-none transition-all font-bold"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-gray-500 ml-1">Message</label>
                      <textarea 
                        required
                        rows={5}
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        placeholder="Tell us more about your inquiry..."
                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-orange-500 outline-none transition-all font-bold resize-none"
                      ></textarea>
                    </div>

                    {status === 'error' && (
                      <div className="flex items-center space-x-2 text-red-500 bg-red-500/10 p-4 rounded-2xl border border-red-500/20">
                        <AlertCircle size={20} />
                        <p className="text-sm font-bold">{errorMsg}</p>
                      </div>
                    )}

                    <button 
                      disabled={status === 'loading'}
                      className="w-full bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white py-5 rounded-2xl font-black text-lg shadow-xl shadow-orange-900/20 transition-all flex items-center justify-center space-x-3 group"
                    >
                      <span>{status === 'loading' ? 'Sending...' : 'Send Message'}</span>
                      {status !== 'loading' && <Send size={20} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />}
                    </button>
                  </form>
                )}
              </div>
            </motion.div>

            {/* FAQ Preview */}
            <div className="mt-12 grid md:grid-cols-3 gap-6">
              {faqs.map((faq, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.6 + (i * 0.1) }}
                  className="bg-white/5 border border-white/10 p-6 rounded-3xl"
                >
                  <h4 className="font-black text-sm mb-2 text-orange-500">{faq.q}</h4>
                  <p className="text-xs text-gray-400 font-medium leading-relaxed">{faq.a}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Map Section Placeholder */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-20 h-96 bg-white/5 border border-white/10 rounded-[3rem] flex flex-col items-center justify-center relative overflow-hidden group"
        >
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=1920&q=80')] bg-cover bg-center opacity-20 grayscale group-hover:grayscale-0 transition-all duration-700"></div>
          <div className="relative z-10 text-center p-8">
            <div className="w-16 h-16 bg-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-orange-900/40">
              <MapPin size={32} />
            </div>
            <h3 className="text-3xl font-black mb-4">Find Us in Patia</h3>
            <p className="text-gray-400 font-medium mb-8 max-w-md mx-auto">
              We're located in the heart of Bhubaneswar's tech hub. Come visit our HQ for a coffee and a chat!
            </p>
            <a 
              href="https://maps.google.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-2 bg-white text-black px-8 py-4 rounded-2xl font-black hover:bg-orange-500 hover:text-white transition-all"
            >
              <span>Open in Google Maps</span>
              <ArrowRight size={20} />
            </a>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Contact;
