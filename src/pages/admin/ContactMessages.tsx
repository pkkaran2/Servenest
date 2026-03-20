import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Mail, 
  Trash2, 
  CheckCircle, 
  Clock, 
  Search, 
  Filter,
  MessageSquare,
  User,
  Calendar,
  ChevronRight,
  Eye
} from 'lucide-react';
import { toast } from 'react-hot-toast';

interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'pending' | 'read' | 'replied';
  createdAt: string;
}

const ContactMessages = () => {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const response = await fetch('/api/admin/contact-messages', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      if (response.ok) {
        setMessages(data);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: number, status: string) => {
    try {
      const response = await fetch(`/api/admin/contact-messages/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ status })
      });
      if (response.ok) {
        toast.success(`Status updated to ${status}`);
        fetchMessages();
        if (selectedMessage?.id === id) {
          setSelectedMessage({ ...selectedMessage, status: status as any });
        }
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update status');
    }
  };

  const deleteMessage = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;
    try {
      const response = await fetch(`/api/admin/contact-messages/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        toast.success('Message deleted');
        fetchMessages();
        if (selectedMessage?.id === id) setSelectedMessage(null);
      }
    } catch (error) {
      console.error('Error deleting message:', error);
      toast.error('Failed to delete message');
    }
  };

  const filteredMessages = messages.filter(msg => {
    const matchesSearch = msg.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          msg.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          msg.subject.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || msg.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-orange-100 text-orange-600';
      case 'read': return 'bg-blue-100 text-blue-600';
      case 'replied': return 'bg-emerald-100 text-emerald-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="p-6 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black tracking-tighter">Contact Messages</h1>
          <p className="text-gray-500 font-medium">Manage customer inquiries and feedback</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="bg-white border border-gray-100 p-1 rounded-xl flex">
            <button 
              onClick={() => setStatusFilter('all')}
              className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${statusFilter === 'all' ? 'bg-gray-900 text-white shadow-lg' : 'text-gray-500 hover:bg-gray-50'}`}
            >
              All
            </button>
            <button 
              onClick={() => setStatusFilter('pending')}
              className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${statusFilter === 'pending' ? 'bg-orange-500 text-white shadow-lg' : 'text-gray-500 hover:bg-gray-50'}`}
            >
              Pending
            </button>
            <button 
              onClick={() => setStatusFilter('read')}
              className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${statusFilter === 'read' ? 'bg-blue-500 text-white shadow-lg' : 'text-gray-500 hover:bg-gray-50'}`}
            >
              Read
            </button>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Messages List */}
        <div className="lg:col-span-1 space-y-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search messages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white border border-gray-100 rounded-2xl focus:ring-2 focus:ring-orange-500 outline-none transition-all font-bold text-sm"
            />
          </div>

          <div className="space-y-3 max-h-[calc(100vh-300px)] overflow-y-auto pr-2 custom-scrollbar">
            {loading ? (
              [1,2,3].map(i => <div key={i} className="h-24 bg-gray-100 rounded-2xl animate-pulse"></div>)
            ) : filteredMessages.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                <MessageSquare className="mx-auto text-gray-300 mb-4" size={40} />
                <p className="text-gray-500 font-bold">No messages found</p>
              </div>
            ) : (
              filteredMessages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  onClick={() => setSelectedMessage(msg)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${selectedMessage?.id === msg.id ? 'bg-orange-50 border-orange-200 shadow-lg shadow-orange-100' : 'bg-white border-gray-100 hover:border-orange-200'}`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md ${getStatusColor(msg.status)}`}>
                      {msg.status}
                    </span>
                    <span className="text-[10px] font-bold text-gray-400">
                      {new Date(msg.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="font-black text-sm truncate mb-1">{msg.subject}</h3>
                  <p className="text-xs text-gray-500 font-bold truncate">{msg.name}</p>
                </motion.div>
              ))
            )}
          </div>
        </div>

        {/* Message Details */}
        <div className="lg:col-span-2">
          {selectedMessage ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              key={selectedMessage.id}
              className="bg-white border border-gray-100 rounded-[2.5rem] p-8 md:p-10 shadow-xl shadow-gray-100 relative overflow-hidden"
            >
              <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-10">
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600">
                      <User size={24} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-black tracking-tighter">{selectedMessage.name}</h2>
                      <div className="flex items-center space-x-2 text-gray-400 text-sm font-bold">
                        <Mail size={14} />
                        <span>{selectedMessage.email}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1.5 text-gray-400 text-xs font-bold">
                      <Calendar size={14} />
                      <span>{new Date(selectedMessage.createdAt).toLocaleString()}</span>
                    </div>
                    <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${getStatusColor(selectedMessage.status)}`}>
                      {selectedMessage.status}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  {selectedMessage.status !== 'replied' && (
                    <button 
                      onClick={() => updateStatus(selectedMessage.id, 'replied')}
                      className="flex items-center space-x-2 bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-black text-xs transition-all shadow-lg shadow-emerald-100"
                    >
                      <CheckCircle size={16} />
                      <span>Mark Replied</span>
                    </button>
                  )}
                  {selectedMessage.status === 'pending' && (
                    <button 
                      onClick={() => updateStatus(selectedMessage.id, 'read')}
                      className="flex items-center space-x-2 bg-blue-500 hover:bg-blue-600 text-white px-5 py-2.5 rounded-xl font-black text-xs transition-all shadow-lg shadow-blue-100"
                    >
                      <Eye size={16} />
                      <span>Mark Read</span>
                    </button>
                  )}
                  <button 
                    onClick={() => deleteMessage(selectedMessage.id)}
                    className="p-2.5 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                    title="Delete Message"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-2">Subject</h4>
                  <p className="text-xl font-black text-gray-900">{selectedMessage.subject}</p>
                </div>
                <div className="bg-gray-50 rounded-3xl p-8 border border-gray-100">
                  <h4 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-4">Message Content</h4>
                  <p className="text-gray-700 font-medium leading-relaxed whitespace-pre-wrap">
                    {selectedMessage.message}
                  </p>
                </div>
              </div>

              <div className="mt-10 pt-10 border-t border-gray-100">
                <a 
                  href={`mailto:${selectedMessage.email}?subject=Re: ${selectedMessage.subject}`}
                  className="inline-flex items-center space-x-3 bg-gray-900 hover:bg-black text-white px-8 py-4 rounded-2xl font-black transition-all group"
                >
                  <Mail size={20} />
                  <span>Reply via Email</span>
                  <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </a>
              </div>
            </motion.div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-12 bg-gray-50 rounded-[2.5rem] border-2 border-dashed border-gray-200">
              <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center shadow-xl mb-6">
                <MessageSquare size={40} className="text-gray-300" />
              </div>
              <h3 className="text-2xl font-black tracking-tighter mb-2">No Message Selected</h3>
              <p className="text-gray-400 font-medium max-w-xs">
                Select a message from the list to view its details and take action.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContactMessages;
