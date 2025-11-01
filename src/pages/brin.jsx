import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Cloud,
  Wind,
  Thermometer,
  Droplets,
  Gauge,
  Activity,
  AlertTriangle,
  Smile,
  Meh,
  Frown,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function Brin() {
  const [sensorData, setSensorData] = useState({
    co2: "-",
    dust: "-",
    anemo: "-",
    nh3: "-",
    temp: "-",
    humidity: "-",
    bmpo: "-",
  });

  const [chartData, setChartData] = useState([]);
  const [timeRange, setTimeRange] = useState("day");
  const [overallQuality, setOverallQuality] = useState("Normal");

  // 🔁 Fetch data tiap 5 detik
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("http://31.97.221.215:3000/api/data");
        const data = await res.json();

        if (Array.isArray(data) && data.length > 0) {
          const latest = data[data.length - data.length];
          setSensorData({
            co2: latest.co2_ppm ?? "-",
            dust: latest.dust_ppm ?? "-",
            anemo: latest.wind_vane ?? "-",
            nh3: latest.nh3_ppm ?? "-",
            temp: latest.suhu_dht ?? "-",
            humidity: latest.kelembapan_dht ?? "-",
            bmpo: latest.tekanan_bmp ?? "-",
          });

          const formatted = data.map((item) => ({
            time:
              item.created_at ||
              new Date().toLocaleTimeString("id-ID", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              }),
            co2: item.co2_ppm,
            dust: item.dust_ppm,
            nh3: item.nh3_ppm,
            temp: item.suhu_dht,
            humidity: item.kelembapan_dht,
            bmpo: item.tekanan_bmp,
          }));

          setChartData(formatted);
          setOverallQuality(checkOverallQuality(latest));
        }
      } catch (err) {
        console.error("⚠️ Gagal ambil data:", err);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  // 🧭 Arah angin dari derajat
  const getWindDirection = (degree) => {
    if (degree === "-" || isNaN(degree)) return "-";
    const directions = [
      "Utara",
      "Timur Laut",
      "Timur",
      "Tenggara",
      "Selatan",
      "Barat Daya",
      "Barat",
      "Barat Laut",
    ];
    const index = Math.round((degree % 360) / 45) % 8;
    return `${directions[index]} (${degree}°)`;
  };

  // 🟢 Indikator kualitas tiap sensor
  const getQualityStatus = (key, value) => {
    if (value === "-" || isNaN(value)) return { text: "Tidak Diketahui", color: "text-gray-400", icon: Meh };

    switch (key) {
      case "co2":
        if (value < 800) return { text: "Baik", color: "text-green-600", icon: Smile };
        if (value < 1200) return { text: "Sedang", color: "text-yellow-600", icon: Meh };
        return { text: "Buruk", color: "text-red-600", icon: Frown };

      case "dust":
        if (value < 75) return { text: "Baik", color: "text-green-600", icon: Smile };
        if (value < 150) return { text: "Sedang", color: "text-yellow-600", icon: Meh };
        return { text: "Buruk", color: "text-red-600", icon: Frown };

      case "nh3":
        if (value < 10) return { text: "Baik", color: "text-green-600", icon: Smile };
        if (value < 25) return { text: "Sedang", color: "text-yellow-600", icon: Meh };
        return { text: "Buruk", color: "text-red-600", icon: Frown };

      case "temp":
        if (value >= 20 && value <= 30) return { text: "Ideal", color: "text-green-600", icon: Smile };
        return { text: "Tidak Ideal", color: "text-red-600", icon: Frown };

      case "humidity":
        if (value >= 40 && value <= 60) return { text: "Ideal", color: "text-green-600", icon: Smile };
        return { text: "Tidak Ideal", color: "text-yellow-600", icon: Meh };

      default:
        return { text: "Normal", color: "text-blue-600", icon: Meh };
    }
  };

  // 🌍 Kualitas keseluruhan
  const checkOverallQuality = (data) => {
    if (!data) return "Tidak Diketahui";
    const { co2_ppm, dust_ppm, nh3_ppm } = data;
    if (co2_ppm > 1200 || dust_ppm > 150 || nh3_ppm > 25) return "Buruk 😷";
    if (co2_ppm > 800 || dust_ppm > 100 || nh3_ppm > 15) return "Sedang 😐";
    return "Baik 😊";
  };

  const sensors = [
    { key: "co2", label: "CO₂", unit: "ppm", icon: Cloud, color: "#3b82f6" },
    { key: "dust", label: "Debu", unit: "ppm", icon: AlertTriangle, color: "#6b7280" },
    { key: "anemo", label: "Arah Angin", unit: "", icon: Wind, color: "#22c55e" },
    { key: "nh3", label: "NH₃", unit: "ppm", icon: Activity, color: "#f59e0b" },
    { key: "temp", label: "Suhu", unit: "°C", icon: Thermometer, color: "#ef4444" },
    { key: "humidity", label: "Kelembapan", unit: "%", icon: Droplets, color: "#06b6d4" },
    { key: "bmpo", label: "Tekanan Udara", unit: "hPa", icon: Gauge, color: "#8b5cf6" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center p-8">
      <motion.h1
        className="text-3xl font-bold text-gray-800 mb-4"
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        🌍 Realtime Air Quality Monitoring
      </motion.h1>

      {/* 🔹 Indikator Kualitas Keseluruhan */}
      <div className="text-lg font-semibold mb-8 px-6 py-3 bg-white border border-gray-300 rounded-xl shadow-sm">
        Kualitas Udara Saat Ini:{" "}
        <span
          className={`font-bold ${
            overallQuality.includes("Baik")
              ? "text-green-600"
              : overallQuality.includes("Sedang")
              ? "text-yellow-600"
              : "text-red-600"
          }`}
        >
          {overallQuality}
        </span>
      </div>

      {/* --- Tombol Range Waktu --- */}
      <div className="flex gap-3 mb-8">
        {["day", "week", "month", "year"].map((range) => (
          <button
            key={range}
            onClick={() => setTimeRange(range)}
            className={`px-4 py-2 rounded-lg font-semibold border ${
              timeRange === range
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
            }`}
          >
            {range.charAt(0).toUpperCase() + range.slice(1)}
          </button>
        ))}
      </div>

      {/* --- Sensor Cards --- */}
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-7xl"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {sensors.map((sensor, i) => {
          const Icon = sensor.icon;
          const value =
            sensor.key === "anemo"
              ? getWindDirection(sensorData.anemo)
              : sensorData[sensor.key];
          const quality = getQualityStatus(sensor.key, parseFloat(sensorData[sensor.key]));

          const QualityIcon = quality.icon;

          return (
            <motion.div
              key={i}
              className="bg-white border border-gray-300 rounded-2xl shadow-sm p-5 hover:shadow-md transition"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <Icon className="w-6 h-6" style={{ color: sensor.color }} />
                  <h2 className="text-lg font-semibold text-gray-800">
                    {sensor.label}
                  </h2>
                </div>
                <p className="text-xl font-bold text-gray-900">
                  {value}
                  {sensor.unit && (
                    <span className="text-sm text-gray-500 ml-1">
                      {sensor.unit}
                    </span>
                  )}
                </p>
              </div>

              {/* 🟢 Indikator kualitas */}
              <div className={`flex items-center gap-2 mb-3 ${quality.color}`}>
                <QualityIcon className="w-5 h-5" />
                <span className="font-medium">{quality.text}</span>
              </div>

              {/* 📈 Grafik Mini */}
              <div className="h-28">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={chartData.slice(-20)}
                    margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="time" hide />
                    <YAxis hide />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey={sensor.key}
                      stroke={sensor.color}
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* --- Chart Besar Keseluruhan --- */}
      <motion.div
        className="w-full max-w-7xl mt-16 bg-white p-6 rounded-2xl shadow-md border border-gray-300"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">
          📊 Grafik Keseluruhan Sensor (Realtime)
        </h2>

        <ResponsiveContainer width="100%" height={400}>
          <LineChart
            data={chartData.slice(-100)}
            margin={{ top: 10, right: 30, left: 0, bottom: 10 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="time" />
            <YAxis />
            <Tooltip
              labelFormatter={(label) => `Waktu: ${label}`}
              formatter={(value, name) => [`${value}`, `${name.toUpperCase()}`]}
            />
            <Legend />
            <Line type="monotone" dataKey="co2" stroke="#3b82f6" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="nh3" stroke="#f59e0b" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="temp" stroke="#ef4444" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="humidity" stroke="#06b6d4" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="bmpo" stroke="#8b5cf6" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="dust" stroke="#6b7280" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      <motion.div
        className="mt-10"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.6 }}
      >
        <Link
          to="/"
          className="inline-block bg-blue-600 text-white px-8 py-3 rounded-xl shadow-md hover:bg-blue-700 hover:scale-105 transition-transform font-semibold"
        >
          ← Kembali ke Dashboard
        </Link>
      </motion.div>
    </div>
  );
}
