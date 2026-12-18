import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { ResultSetHeader } from "mysql2";

// GET: แสดงข้อมูลทั้งหมด
export async function GET() {
  try {
    const [rows] = await pool.execute(
      "SELECT * FROM student_certificate_requests ORDER BY id DESC"
    );
    return NextResponse.json(rows, { status: 200 });
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json(
      { message: "เกิดข้อผิดพลาดในการดึงข้อมูล" },
      { status: 500 }
    );
  }
}

// POST: บันทึกข้อมูลคำร้องใหม่
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      student_id,
      full_name,
      faculty,
      major,
      certificate_type,
      reason,
      quantity,
      language,
    } = body;

    if (!student_id || !full_name || !certificate_type || !reason) {
      return NextResponse.json(
        { message: "กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน" },
        { status: 400 }
      );
    }

    const [result] = await pool.execute<ResultSetHeader>(
      `INSERT INTO student_certificate_requests 
      (student_id, full_name, faculty, major, certificate_type, reason, quantity, language) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        student_id,
        full_name,
        faculty || "",
        major || "",
        certificate_type,
        reason,
        quantity || 1,
        language || "TH",
      ]
    );

    return NextResponse.json(
      { message: "บันทึกคำร้องเรียบร้อยแล้ว", id: result.insertId },
      { status: 201 }
    );
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json(
      { message: "เกิดข้อผิดพลาดในการบันทึกข้อมูล" },
      { status: 500 }
    );
  }
}