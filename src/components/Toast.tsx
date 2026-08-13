"use client";

export default function Toast({ message }: { message: string }) {
  return (
    <div className="animate-rise-fast absolute inset-x-[22px] bottom-[140px] z-[90] rounded-2xl bg-ink px-[18px] py-[14px] text-[13.5px] text-[#F5EFE7]">
      {message}
    </div>
  );
}
