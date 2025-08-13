"use client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import Meeting from "@/components/meeting";

export default function AddPage() {
  return (
    <div className="container mx-auto h-[calc(100dvh-64px)] px-4">
    <Meeting/>
    </div>
  );
}
