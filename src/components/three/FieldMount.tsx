"use client";
import dynamic from "next/dynamic";

const Field = dynamic(() => import("./Field"), { ssr: false });
export default function FieldMount() { return <Field />; }
