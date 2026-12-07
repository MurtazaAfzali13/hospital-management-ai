"use client";

import { useState, type FormEvent } from "react";
import { Calendar, CheckCircle2, ArrowRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "../layout/LanguageContext";
import { useBooking } from "../layout/BookingContext";

const data = {
  en: {
    title: "Your next step to better health",
    sub: "Choose the care and date that work for you.",
    name: "Patient Name",
    department: "Department",
    date: "Preferred Date",
    contact: "Phone or Email",
    submit: "Review Appointment",
    confirmation: "Your appointment preview",
    receipt: "Details ready for your care team",
    notice:
      "This is a preview only. No appointment has been booked and your details have not been sent or saved.",
    done: "Done",
    required: "Please enter your name.",
    invalidDate: "Choose today or a future date.",
    invalidContact: "Enter a valid phone number or email.",
    options: [
      "Primary Care",
      "Specialist Care",
      "Diagnostic Services",
      "Mental Health",
      "Pediatrics",
      "Preventive Care",
    ],
  },
  fa: {
    title: "قدم بعدی به سوی سلامتی",
    sub: "خدمات و تاریخ مناسب خود را انتخاب کنید.",
    name: "نام بیمار",
    department: "بخش",
    date: "تاریخ دلخواه",
    contact: "تلفن یا ایمیل",
    submit: "بررسی نوبت",
    confirmation: "پیش‌نمایش نوبت شما",
    receipt: "جزئیات آماده برای تیم مراقبت",
    notice:
      "این تنها پیش‌نمایش است. نوبتی رزرو نشده و اطلاعات شما ارسال یا ذخیره نشده است.",
    done: "تمام",
    required: "لطفاً نام خود را وارد کنید.",
    invalidDate: "امروز یا یک تاریخ آینده را انتخاب کنید.",
    invalidContact: "تلفن یا ایمیل معتبر وارد کنید.",
    options: [
      "مراقبت اولیه",
      "مراقبت تخصصی",
      "خدمات تشخیصی",
      "صحت روان",
      "اطفال",
      "مراقبت پیشگیرانه",
    ],
  },
};

const keys = [
  "primary",
  "specialist",
  "diagnostic",
  "mental",
  "pediatrics",
  "preventive",
];

export function validateAppointment(
  values: { name: string; date: string; contact: string },
  today: string,
) {
  return {
    name: values.name.trim().length < 2,
    date:
      !/^\d{4}-\d{2}-\d{2}$/.test(values.date) ||
      values.date < today ||
      Number.isNaN(Date.parse(values.date)),
    contact: !(
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.contact.trim()) ||
      (/^\+?[\d\s()-]{7,20}$/.test(values.contact.trim()) &&
        values.contact.replace(/\D/g, "").length >= 7)
    ),
  };
}

function AppointmentForm() {
  const { language } = useLanguage();
  const { selectedDepartment, closeBooking } = useBooking();
  const t = data[language];

  const [values, setValues] = useState({
    name: "",
    date: "",
    contact: "",
    department: keys.includes(selectedDepartment)
      ? selectedDepartment
      : selectedDepartment === "chronic"
        ? "specialist"
        : "primary",
  });

  const [errors, setErrors] = useState({
    name: false,
    date: false,
    contact: false,
  });
  const [confirmed, setConfirmed] = useState(false);

  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    "0",
  )}-${String(now.getDate()).padStart(2, "0")}`;

  function submit(event: FormEvent) {
    event.preventDefault();
    const result = validateAppointment(values, today);
    setErrors(result);
    if (!Object.values(result).some(Boolean)) setConfirmed(true);
  }

  return (
    <div dir={language === "fa" ? "rtl" : "ltr"}>
      {confirmed ? (
        <>
          <CheckCircle2 className="mb-5 size-12 text-primary" />
          <DialogTitle className="text-2xl font-bold">
            {t.confirmation}
          </DialogTitle>
          <DialogDescription className="mt-3">{t.receipt}</DialogDescription>
          <dl className="my-6 space-y-4 rounded-xl bg-secondary p-5 text-sm">
            {[
              [t.name, values.name],
              [t.department, t.options[keys.indexOf(values.department)]],
              [t.date, values.date],
              [t.contact, values.contact],
            ].map(([label, value]) => (
              <div key={label} className="grid grid-cols-2 gap-4">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="break-words font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mb-6 text-xs leading-6 text-muted-foreground">
            {t.notice}
          </p>
          <Button
            className="h-11 w-full rounded-full bg-primary font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
            onClick={closeBooking}
          >
            {t.done}
          </Button>
        </>
      ) : (
        <>
          <span className="mb-5 grid size-12 place-items-center rounded-xl bg-secondary text-primary">
            <Calendar />
          </span>
          <DialogTitle className="text-2xl font-bold leading-tight">
            {t.title}
          </DialogTitle>
          <DialogDescription className="mt-3">{t.sub}</DialogDescription>
          <form onSubmit={submit} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="patient-name"
                className="mb-2 block text-xs font-semibold"
              >
                {t.name}
              </label>
              <Input
                id="patient-name"
                value={values.name}
                onChange={(e) => setValues({ ...values, name: e.target.value })}
                autoComplete="name"
                aria-invalid={errors.name}
              />
              {errors.name && (
                <p role="alert" className="mt-1 text-xs text-destructive">
                  {t.required}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="department"
                className="mb-2 block text-xs font-semibold"
              >
                {t.department}
              </label>
              <select
                id="department"
                value={values.department}
                onChange={(e) =>
                  setValues({ ...values, department: e.target.value })
                }
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                {keys.map((key, i) => (
                  <option key={key} value={key}>
                    {t.options[i]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="appointment-date"
                className="mb-2 block text-xs font-semibold"
              >
                {t.date}
              </label>
              <Input
                id="appointment-date"
                type="date"
                min={today}
                value={values.date}
                onChange={(e) => setValues({ ...values, date: e.target.value })}
                aria-invalid={errors.date}
              />
              {errors.date && (
                <p role="alert" className="mt-1 text-xs text-destructive">
                  {t.invalidDate}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="patient-contact"
                className="mb-2 block text-xs font-semibold"
              >
                {t.contact}
              </label>
              <Input
                id="patient-contact"
                value={values.contact}
                onChange={(e) =>
                  setValues({ ...values, contact: e.target.value })
                }
                autoComplete="email"
                aria-invalid={errors.contact}
              />
              {errors.contact && (
                <p role="alert" className="mt-1 text-xs text-destructive">
                  {t.invalidContact}
                </p>
              )}
            </div>

            <p className="text-[10px] leading-5 text-muted-foreground">
              {t.notice}
            </p>

            <Button
              type="submit"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
            >
              {t.submit}
              <ArrowRight className="size-4 rtl:rotate-180" />
            </Button>
          </form>
        </>
      )}
    </div>
  );
}

export default function AppointmentModal() {
  const { isBookingOpen, closeBooking } = useBooking();

  return (
    <Dialog
      open={isBookingOpen}
      onOpenChange={(open) => {
        if (!open) closeBooking();
      }}
    >
      <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl p-7">
        <AppointmentForm />
      </DialogContent>
    </Dialog>
  );
}