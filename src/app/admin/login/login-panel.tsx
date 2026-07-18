"use client";

import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function LoginPanel({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="w-full max-w-sm"
    >
      <Card className="shadow-xl ring-primary/10">
        <CardHeader>
          <img src="/logo.svg" alt="" className="mb-1 size-10 rounded-lg" />
          <CardTitle className="text-xl text-primary">Wardiere Admin</CardTitle>
          <CardDescription>
            Sign in to manage products and categories.
          </CardDescription>
        </CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
    </motion.div>
  );
}
