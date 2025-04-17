import React from 'react';
import { Link } from "wouter";

export default function TestPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full">
        <h1 className="text-2xl font-bold text-center mb-6">Test Page</h1>
        <p className="text-gray-600 mb-4">
          This is a simple test page to verify that routing is working properly.
        </p>
        <div className="flex flex-col gap-3 mt-6">
          <Link href="/" className="text-blue-500 hover:text-blue-700 underline text-center">
            Go to Home Page
          </Link>
          <Link href="/auth" className="text-blue-500 hover:text-blue-700 underline text-center">
            Go to Auth Page
          </Link>
          <Link href="/dashboard" className="text-blue-500 hover:text-blue-700 underline text-center">
            Go to Dashboard (requires login)
          </Link>
          <Link href="/nlp-assistant" className="text-blue-500 hover:text-blue-700 underline text-center">
            Go to NLP Assistant (requires login)
          </Link>
        </div>
      </div>
    </div>
  );
}