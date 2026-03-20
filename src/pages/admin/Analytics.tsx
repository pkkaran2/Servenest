import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Package, DollarSign, Users, Utensils, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import api from '../../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const Analytics = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data } = await api.get('/admin/analytics');
        setData(data);
      } catch (error) {
        console.error('Error fetching analytics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) return <div className="animate-pulse space-y-8">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
      {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-white rounded-3xl border border-gray-100"></div>)}
    </div>
    <div className="h-96 bg-white rounded-3xl border border-gray-100"></div>
  </div>;

  const stats = [
    { label: 'Total Revenue', value: `₹${data.stats.totalRevenue}`, icon: <DollarSign size={24} />, color: 'bg-green-50 text-green-600', trend: '+12.5%', isUp: true },
    { label: 'Total Orders', value: data.stats.totalOrders, icon: <Package size={24} />, color: 'bg-blue-50 text-blue-600', trend: '+8.2%', isUp: true },
    { label: 'Total Users', value: data.stats.totalUsers, icon: <Users size={24} />, color: 'bg-purple-50 text-purple-600', trend: '+15.1%', isUp: true },
    { label: 'Active Products', value: data.stats.totalProducts, icon: <Utensils size={24} />, color: 'bg-orange-50 text-orange-600', trend: '-2.4%', isUp: false },
  ];

  const chartData = Object.entries(data.monthlyRevenue).map(([month, revenue]) => ({
    month,
    revenue
  }));

  return (
    <div className="space-y-12">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black text-gray-900 mb-2 leading-none">Analytics Overview</h1>
          <p className="text-gray-500 font-medium">Real-time performance metrics for ServeNest Bhubaneswar.</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-xl border border-gray-100 text-xs font-bold text-gray-400">
          Last Updated: {new Date().toLocaleTimeString()}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-soft flex flex-col justify-between relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-gray-50 rounded-full -mr-12 -mt-12 group-hover:bg-orange-50 transition-colors"></div>
            <div className="relative z-10">
              <div className={`w-14 h-14 ${stat.color} rounded-2xl flex items-center justify-center mb-6 shadow-sm`}>
                {stat.icon}
              </div>
              <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">{stat.label}</p>
              <h3 className="text-3xl font-black text-gray-900 leading-none mb-4">{stat.value}</h3>
              <div className={`flex items-center text-xs font-black ${stat.isUp ? 'text-green-600' : 'text-red-600'}`}>
                {stat.isUp ? <ArrowUpRight size={14} className="mr-1" /> : <ArrowDownRight size={14} className="mr-1" />}
                <span>{stat.trend} from last month</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Revenue Chart */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-soft"
      >
        <div className="flex justify-between items-center mb-10">
          <h3 className="text-2xl font-black text-gray-900">Revenue Growth</h3>
          <div className="flex space-x-2">
            <button className="px-4 py-2 bg-gray-900 text-white rounded-xl text-xs font-bold">Monthly</button>
            <button className="px-4 py-2 bg-gray-50 text-gray-400 rounded-xl text-xs font-bold hover:bg-gray-100 transition-colors">Weekly</button>
          </div>
        </div>
        
        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ea580c" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#ea580c" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="month" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }}
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }}
                tickFormatter={(value) => `₹${value}`}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  borderRadius: '16px', 
                  border: 'none', 
                  boxShadow: '0 10px 30px -10px rgba(0,0,0,0.1)',
                  fontWeight: 800,
                  fontSize: '14px'
                }}
                cursor={{ stroke: '#ea580c', strokeWidth: 2, strokeDasharray: '5 5' }}
              />
              <Area 
                type="monotone" 
                dataKey="revenue" 
                stroke="#ea580c" 
                strokeWidth={4} 
                fillOpacity={1} 
                fill="url(#colorRevenue)" 
                animationDuration={2000}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  );
};

export default Analytics;
