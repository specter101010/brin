import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

export default function DataTablePage() {
  const navigate = useNavigate();

  // ✅ Generate data dummy untuk 30 hari
  const generateDummyData = () => {
    const data = [];
    for (let d = 1; d <= 30; d++) {
      for (let i = 0; i < 10; i++) {
        data.push({
          id: (d - 1) * 10 + i + 1,
          date: `2025-10-${String(d).padStart(2, "0")}`,
          time: `${String(i + 8).padStart(2, "0")}:00`,
          ph: (6.5 + Math.random() * 2).toFixed(2),
          tds: (250 + Math.random() * 100).toFixed(0),
        });
      }
    }
    return data;
  };

  const allData = generateDummyData();

  // State tanggal & pagination
  const [selectedDate, setSelectedDate] = useState("2025-10-01");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  // Filter data sesuai tanggal
  const filteredData = allData.filter((item) => item.date === selectedDate);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  // Data yang ditampilkan per halaman
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentData = filteredData.slice(startIndex, startIndex + itemsPerPage);

  // Fungsi navigasi halaman
  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage((prev) => prev + 1);
  };

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage((prev) => prev - 1);
  };

  const handleDateChange = (e) => {
    setSelectedDate(e.target.value);
    setCurrentPage(1); // reset halaman saat ganti tanggal
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 p-8 flex flex-col items-center">
      {/* Tombol Kembali */}
      <div className="w-full max-w-5xl mb-4">
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-2 bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-xl shadow-sm transition-all duration-200"
        >
          ⬅ Kembali
        </button>
      </div>

      <motion.h1
        className="text-4xl font-bold text-gray-800 mb-6 tracking-tight"
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        📆 Water Quality Data (Per Tanggal)
      </motion.h1>

      {/* Filter tanggal */}
      <div className="mb-6 flex items-center gap-3 bg-white/80 p-3 rounded-xl shadow-md border border-gray-100">
        <label htmlFor="date" className="font-medium text-gray-700">
          Pilih tanggal:
        </label>
        <input
          type="date"
          id="date"
          value={selectedDate}
          onChange={handleDateChange}
          className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          min="2025-10-01"
          max="2025-10-30"
        />
      </div>

      {/* Tabel data */}
      <div className="w-full max-w-5xl bg-white/80 backdrop-blur-md rounded-2xl shadow-lg border border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">
          Data pada {selectedDate}
        </h2>

        {filteredData.length === 0 ? (
          <p className="text-gray-500 text-center py-10">
            Tidak ada data untuk tanggal ini.
          </p>
        ) : (
          <>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-blue-100/60 text-gray-700 border-b border-gray-200">
                  <th className="py-3 px-4 font-semibold">No</th>
                  <th className="py-3 px-4 font-semibold">Waktu</th>
                  <th className="py-3 px-4 font-semibold">pH</th>
                  <th className="py-3 px-4 font-semibold">TDS (ppm)</th>
                </tr>
              </thead>
              <tbody>
                {currentData.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-blue-50 transition-all border-b border-gray-100"
                  >
                    <td className="py-3 px-4">{item.id}</td>
                    <td className="py-3 px-4">{item.time}</td>
                    <td
                      className={`py-3 px-4 font-semibold ${
                        item.ph < 6.5 || item.ph > 8.5
                          ? "text-red-500"
                          : "text-blue-600"
                      }`}
                    >
                      {item.ph}
                    </td>
                    <td
                      className={`py-3 px-4 font-semibold ${
                        item.tds > 500 ? "text-red-500" : "text-teal-600"
                      }`}
                    >
                      {item.tds}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Navigasi halaman */}
            {totalPages > 1 && (
              <div className="flex justify-between items-center mt-6">
                <button
                  onClick={handlePrev}
                  disabled={currentPage === 1}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    currentPage === 1
                      ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                      : "bg-blue-600 text-white hover:bg-blue-700"
                  }`}
                >
                  ← Sebelumnya
                </button>

                <p className="text-gray-700 font-medium">
                  Halaman {currentPage} dari {totalPages}
                </p>

                <button
                  onClick={handleNext}
                  disabled={currentPage === totalPages}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    currentPage === totalPages
                      ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                      : "bg-blue-600 text-white hover:bg-blue-700"
                  }`}
                >
                  Selanjutnya →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
