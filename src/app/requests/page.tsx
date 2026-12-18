"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

interface CertificateRequest {
  id: number;
  student_id: string;
  full_name: string;
  faculty: string;
  major: string;
  certificate_type: string;
  reason: string;
  quantity: number;
  language: "TH" | "EN";
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

export default function RequestsPage() {
  const [requests, setRequests] = useState<CertificateRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<CertificateRequest | null>(null);

  const [formData, setFormData] = useState({
    student_id: "",
    full_name: "",
    faculty: "",
    major: "",
    certificate_type: "ใบรับรองสภาพนักศึกษา",
    reason: "",
    quantity: 1,
    language: "TH" as "TH" | "EN",
  });

  // ดึงข้อมูลทั้งหมด (GET /api/requests)
  async function fetchRequests() {
    setLoading(true);
    try {
      const res = await fetch("/api/requests");
      if (res.ok) {
        const data = await res.json();
        setRequests(data);
      }
    } catch (err) {
      console.error("Failed to fetch:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchRequests();
  }, []);

  // ส่งคำร้องใหม่ (POST /api/requests)
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const result = await res.json();

      if (res.ok) {
        setMessage({ type: "success", text: `บันทึกคำร้องเรียบร้อยแล้ว (รหัสคำร้อง #${result.id})` });
        setFormData({
          student_id: "",
          full_name: "",
          faculty: "",
          major: "",
          certificate_type: "ใบรับรองสภาพนักศึกษา",
          reason: "",
          quantity: 1,
          language: "TH",
        });
        fetchRequests();
      } else {
        setMessage({ type: "error", text: result.message || "เกิดข้อผิดพลาดในการบันทึกข้อมูล" });
      }
    } catch {
      setMessage({ type: "error", text: "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้" });
    } finally {
      setSubmitting(false);
    }
  }

  // ดูรายละเอียดตาม ID (GET /api/requests/[id])
  async function handleViewDetail(id: number) {
    try {
      const res = await fetch(`/api/requests/${id}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedRequest(data);
      }
    } catch (err) {
      console.error("Failed to fetch detail:", err);
    }
  }

  const statusBadge = (status: string) => {
    if (status === "approved") {
      return <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-emerald-100 text-emerald-700">อนุมัติแล้ว</span>;
    }
    if (status === "rejected") {
      return <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-rose-100 text-rose-700">ไม่อนุมัติ</span>;
    }
    return <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-amber-100 text-amber-700">รอดำเนินการ</span>;
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-blue-600 rounded-2xl p-6 sm:p-8 text-white shadow-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              ระบบยื่นคำร้องขอใบรับรองนักศึกษา
            </h1>
            <p className="mt-2 text-indigo-100 text-sm sm:text-base">
              แบบฟอร์มออนไลน์สำหรับการให้บริการภายในมหาวิทยาลัย (W06 Next.js API + MySQL)
            </p>
          </div>

          <Link
            href="/"
            className="bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white font-medium px-4 py-2.5 rounded-xl text-sm transition text-center whitespace-nowrap"
          >
            ← กลับหน้าหลัก
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* ฟอร์มยื่นคำร้อง (ซ้าย) */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <span className="w-2 h-6 bg-indigo-600 rounded-full inline-block"></span>
                ยื่นคำร้องใหม่
              </h2>

              {message && (
                <div
                  className={`mb-4 p-3 rounded-xl text-sm font-medium ${
                    message.type === "success"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-rose-50 text-rose-700 border border-rose-200"
                  }`}
                >
                  {message.text}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      รหัสนักศึกษา *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="เช่น 6714421021"
                      value={formData.student_id}
                      onChange={(e) => setFormData({ ...formData, student_id: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      ชื่อ-นามสกุล *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="เช่น ณัฐนันท์ ใจดี"
                      value={formData.full_name}
                      onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">คณะ</label>
                    <input
                      type="text"
                      placeholder="เช่น วิทยาศาสตร์และเทคโนโลยี"
                      value={formData.faculty}
                      onChange={(e) => setFormData({ ...formData, faculty: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">สาขาวิชา</label>
                    <input
                      type="text"
                      placeholder="เช่น เทคโนโลยีสารสนเทศ"
                      value={formData.major}
                      onChange={(e) => setFormData({ ...formData, major: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    ประเภทใบรับรอง *
                  </label>
                  <select
                    value={formData.certificate_type}
                    onChange={(e) => setFormData({ ...formData, certificate_type: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="ใบรับรองสภาพนักศึกษา">ใบรับรองสภาพนักศึกษา</option>
                    <option value="ใบรับรองความประพฤติ">ใบรับรองความประพฤติ</option>
                    <option value="ใบรับรองผลการศึกษา (Transcript)">ใบรับรองผลการศึกษา (Transcript)</option>
                    <option value="ใบรับรองการสำเร็จการศึกษา">ใบรับรองการสำเร็จการศึกษา</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    เหตุผลในการขอ *
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="เช่น ใช้ประกอบการสมัครทุนการศึกษา หรือสมัครฝึกงาน"
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      จำนวน (ฉบับ)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={formData.quantity}
                      onChange={(e) =>
                        setFormData({ ...formData, quantity: Number(e.target.value) || 1 })
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      ภาษาที่ต้องการ
                    </label>
                    <select
                      value={formData.language}
                      onChange={(e) =>
                        setFormData({ ...formData, language: e.target.value as "TH" | "EN" })
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="TH">ภาษาไทย (TH)</option>
                      <option value="EN">ภาษาอังกฤษ (EN)</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-medium py-2.5 px-4 rounded-xl transition duration-200 shadow-sm cursor-pointer"
                >
                  {submitting ? "กำลังบันทึกข้อมูล..." : "ส่งคำร้องขอใบรับรอง"}
                </button>
              </form>
            </div>
          </div>

          {/* ตารางรายการคำร้อง (ขวา) */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                  <span className="w-2 h-6 bg-blue-500 rounded-full inline-block"></span>
                  รายการคำร้องทั้งหมด ({requests.length})
                </h2>
                <button
                  onClick={fetchRequests}
                  className="text-sm text-indigo-600 hover:text-indigo-800 font-medium cursor-pointer"
                >
                  รีเฟรชข้อมูล
                </button>
              </div>

              {loading ? (
                <div className="text-center py-12 text-slate-400 text-sm">กำลังโหลดข้อมูล...</div>
              ) : requests.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-sm">
                  ยังไม่มีรายการคำร้องในระบบ
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                        <th className="py-3 px-2">ID</th>
                        <th className="py-3 px-2">นักศึกษา</th>
                        <th className="py-3 px-2">ประเภทใบรับรอง</th>
                        <th className="py-3 px-2">สถานะ</th>
                        <th className="py-3 px-2 text-right">จัดการ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {requests.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50 transition">
                          <td className="py-3 px-2 font-mono text-slate-500">#{item.id}</td>
                          <td className="py-3 px-2">
                            <div className="font-medium text-slate-800">{item.full_name}</div>
                            <div className="text-xs text-slate-500">{item.student_id}</div>
                          </td>
                          <td className="py-3 px-2 text-slate-700">
                            <div>{item.certificate_type}</div>
                            <div className="text-xs text-slate-400">
                              {item.quantity} ฉบับ ({item.language})
                            </div>
                          </td>
                          <td className="py-3 px-2">{statusBadge(item.status)}</td>
                          <td className="py-3 px-2 text-right">
                            <button
                              onClick={() => handleViewDetail(item.id)}
                              className="text-xs font-medium text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition cursor-pointer"
                            >
                              ดูรายละเอียด
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal แสดงรายละเอียดตาม ID */}
      {selectedRequest && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedRequest(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-800">
                รายละเอียดคำร้อง #{selectedRequest.id}
              </h3>
              {statusBadge(selectedRequest.status)}
            </div>

            <div className="space-y-2.5 text-sm text-slate-700">
              <div className="flex justify-between">
                <span className="text-slate-500">รหัสนักศึกษา:</span>
                <span className="font-medium">{selectedRequest.student_id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">ชื่อ-นามสกุล:</span>
                <span className="font-medium">{selectedRequest.full_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">คณะ:</span>
                <span className="font-medium">{selectedRequest.faculty || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">สาขาวิชา:</span>
                <span className="font-medium">{selectedRequest.major || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">ประเภทใบรับรอง:</span>
                <span className="font-medium">{selectedRequest.certificate_type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">จำนวน / ภาษา:</span>
                <span className="font-medium">
                  {selectedRequest.quantity} ฉบับ ({selectedRequest.language})
                </span>
              </div>
              <div className="pt-2 border-t border-slate-100">
                <span className="text-slate-500 block mb-1">เหตุผลในการขอ:</span>
                <p className="bg-slate-50 p-3 rounded-xl text-slate-800">
                  {selectedRequest.reason}
                </p>
              </div>
              <div className="text-xs text-slate-400 text-right pt-1">
                ยื่นเมื่อ: {new Date(selectedRequest.created_at).toLocaleString("th-TH")}
              </div>
            </div>

            <button
              onClick={() => setSelectedRequest(null)}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-2 rounded-xl transition cursor-pointer"
            >
              ปิดหน้าต่าง
            </button>
          </div>
        </div>
      )}
    </div>
  );
}