"use client";

import Link from "next/link";
import { Plus, Workflow, Loader2, ArrowRight, Sparkles } from "lucide-react";
import { useUser, SignInButton, UserButton } from "@clerk/nextjs";

export default function HomePage() {
  const { isSignedIn, isLoaded } = useUser();

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-violet-600" />
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-white to-violet-50 flex flex-col items-center justify-center gap-6 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-violet-100/60 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-indigo-100/40 rounded-full blur-[80px] pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center gap-8">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 border border-violet-200/60 shadow-sm">
            <Workflow className="w-10 h-10 text-violet-600" />
          </div>
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 tracking-tight">NextFlow</h1>
            <p className="text-gray-500 mt-3 text-base max-w-xs">Visual AI Workflow Builder — connect, configure, and run.</p>
          </div>
          <SignInButton mode="modal">
            <button className="inline-flex items-center gap-2.5 px-7 py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-semibold shadow-md shadow-violet-200 transition-all duration-200 hover:shadow-lg hover:shadow-violet-200">
              Get Started
              <ArrowRight className="w-4 h-4" />
            </button>
          </SignInButton>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-1.5 rounded-lg bg-violet-50">
              <Workflow className="w-5 h-5 text-violet-600" />
            </div>
            <h1 className="text-lg font-bold text-gray-900 tracking-tight">NextFlow</h1>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/workflow/new"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-semibold shadow-sm transition-all duration-200 hover:shadow-md"
            >
              <Plus className="w-4 h-4" />
              New Workflow
            </Link>
            <div className="w-px h-8 bg-gray-200" />
            <UserButton
              appearance={{
                elements: {
                  avatarBox: "w-9 h-9",
                },
              }}
            />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex items-center gap-2.5 mb-8">
          <Sparkles className="w-5 h-5 text-violet-500" />
          <h2 className="text-xl font-semibold text-gray-900">Your Workflows</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <Link
            href="/workflow/new"
            className="group flex flex-col items-center justify-center h-52 border-2 border-dashed border-gray-200 rounded-2xl hover:border-violet-300 hover:bg-violet-50/50 transition-all duration-200"
          >
            <div className="p-3.5 rounded-xl bg-gray-100 group-hover:bg-violet-100 transition-colors mb-3">
              <Plus className="w-6 h-6 text-gray-400 group-hover:text-violet-500 transition-colors" />
            </div>
            <p className="text-sm text-gray-400 group-hover:text-violet-600 font-medium transition-colors">Create new workflow</p>
          </Link>
        </div>
      </main>
    </div>
  );
}
