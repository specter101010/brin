import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Droplet, Waves } from "lucide-react";
import { FaWater } from "react-icons/fa";
import mqtt from "mqtt";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const [ph, setPh] = useState(7.0);
  const [tds, setTds] = useState(300);
  const [data, setData] = useState([]);

  useEffect(() => {
    const client = mqtt.connect("ws://localhost:8083/mqtt");
  
    client.on("connect", () => {
      console.log("✅ Connected to MQTT Broker");
  
      client.subscribe("sensor/ph");
      client.subscribe("sensor/tds");
      console.log("📡 Subscribed to topics");
    });
  
    client.on("message", (topic, message) => {
      try {   
        const parsed = JSON.parse(message.toString());
        const timestamp = new Date(parsed.timestamp).toLocaleTimeString();
  
        if (topic === "sensor/ph" && parsed.ph !== undefined) {
          setPh(parsed.ph);
          setData(prev => [...prev.slice(-19), { name: timestamp, ph: parsed.ph, tds }]);
        } else if (topic === "sensor/tds" && parsed.tds !== undefined) {
          setTds(parsed.tds);
          setData(prev => [...prev.slice(-19), { name: timestamp, ph, tds: parsed.tds }]);
        }
  
        console.log("📥 Received:", parsed, "Current state:", { ph, tds });
      } catch (err) {
        console.error("⚠️ Failed to parse MQTT message:", message.toString(), err);
      }
    });
  
    return () => client.end();
  }, []); // [] supaya effect cuma jalan 1x
  

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 p-8 flex flex-col items-center">
      <motion.h1
        className="text-4xl font-bold text-gray-800 mb-8 tracking-tight"
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        💧 Realtime Water Quality Dashboard
      </motion.h1>

      {/* Card PH & TDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-4xl mb-10">
        {/* pH Card */}
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          <Card className="shadow-lg bg-white/80 backdrop-blur-sm border border-blue-100">
            <CardHeader className="flex items-center gap-2">
              <Droplet className="text-blue-500" />
              <CardTitle className="text-lg font-semibold text-gray-700">
                pH Sensor
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center">
              <motion.div
                className="text-5xl font-bold text-blue-600"
                transition={{ duration: 2, repeat: Infinity }}
              >
                {ph.toFixed(2)}
              </motion.div>
              <p className="text-gray-500 mt-2">Ideal range: 6.5 - 8.5</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* TDS Card */}
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          <Card className="shadow-lg bg-white/80 backdrop-blur-sm border border-teal-100">
            <CardHeader className="flex items-center gap-2">
              <Waves className="text-teal-500" />
              <CardTitle className="text-lg font-semibold text-gray-700">
                TDS Sensor
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center">
              <motion.div
                className="text-5xl font-bold text-teal-600 flex items-center gap-2"
                transition={{ duration: 2, repeat: Infinity }}
              >
                <FaWater /> {tds.toFixed(0)} ppm
              </motion.div>
              <p className="text-gray-500 mt-2">Ideal range: &lt; 500 ppm</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Grafik */}
      <motion.div
        className="w-full max-w-5xl bg-white/80 backdrop-blur-md rounded-2xl p-6 shadow-lg border border-gray-100"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.6 }}
      >
        <h2 className="text-xl font-semibold text-gray-700 mb-4">
          Grafik Realtime pH & TDS
        </h2>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="ph"
              stroke="#3b82f6"
              strokeWidth={3}
              dot={false}
              name="pH"
            />
            <Line
              type="monotone"
              dataKey="tds"
              stroke="#14b8a6"
              strokeWidth={3}
              dot={false}
              name="TDS (ppm)"
            />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Tombol ke halaman tabel */}
      <motion.div
        className="mt-10"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.6 }}
      >
        <Link
          to="/data"
          className="inline-block bg-blue-600 text-white px-8 py-3 rounded-xl shadow-md hover:bg-blue-700 hover:scale-105 transition-transform font-semibold"
        >
          Lihat Data Lengkap →
        </Link>
      </motion.div>
    </div>
  );
}
