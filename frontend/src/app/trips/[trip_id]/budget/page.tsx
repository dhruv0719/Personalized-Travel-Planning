"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { 
  DollarSign, 
  PieChart, 
  Plus, 
  ArrowLeft, 
  Calendar, 
  Layers, 
  Trash2,
  TrendingUp,
  CreditCard,
  Utensils,
  Plane,
  Home,
  Compass
} from "lucide-react";
import { ApiClient } from "@/lib/api";
import { BudgetSummary, TripExpense } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";

export default function TripBudgetPage() {
  const params = useParams();
  const tripId = params.trip_id as string;

  const [budget, setBudget] = useState<BudgetSummary | null>(null);
  const [expenses, setExpenses] = useState<TripExpense[]>([]);
  const [isAddExpenseModalOpen, setIsAddExpenseModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Expense form
  const [expCategory, setExpCategory] = useState("transport");
  const [expDesc, setExpDesc] = useState("");
  const [expAmount, setExpAmount] = useState("100");
  const [expDate, setExpDate] = useState("");

  const refreshData = async () => {
    try {
      const [bData, tripData] = await Promise.all([
        ApiClient.getTripBudget(tripId),
        ApiClient.getTrip(tripId),
      ]);
      setBudget(bData);
      setExpenses(tripData.expenses || []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        await refreshData();
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, [tripId]);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await ApiClient.addExpense({
        trip_id: tripId,
        category: expCategory,
        description: expDesc || `${expCategory} expense`,
        amount: parseFloat(expAmount) || 0,
        expense_date: expDate || undefined,
      });
      setIsAddExpenseModalOpen(false);
      setExpDesc("");
      await refreshData();
    } catch (err: any) {
      alert(`Could not log expense: ${err.message}`);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    try {
      await ApiClient.deleteExpense(id);
      await refreshData();
    } catch (e: any) {
      alert(e.message);
    }
  };

  if (isLoading || !budget) {
    return <div className="py-20 text-center text-slate-400 text-xs">Calculating budget...</div>;
  }

  const categoryItems = [
    { key: "transport", label: "Transport & Transit", amount: budget.transport, icon: Plane, color: "bg-cyan-500", percent: budget.category_percentages.transport || 0 },
    { key: "accommodation", label: "Stays & Hotels", amount: budget.accommodation, icon: Home, color: "bg-indigo-500", percent: budget.category_percentages.accommodation || 0 },
    { key: "food", label: "Food & Dining", amount: budget.food, icon: Utensils, color: "bg-amber-500", percent: budget.category_percentages.food || 0 },
    { key: "activities", label: "Tours & Sights", amount: budget.activities, icon: Compass, color: "bg-brand-500", percent: budget.category_percentages.activities || 0 },
    { key: "shopping", label: "Shopping & Souvenirs", amount: budget.shopping, icon: CreditCard, color: "bg-pink-500", percent: budget.category_percentages.shopping || 0 },
    { key: "other", label: "Other / Misc", amount: budget.other, icon: DollarSign, color: "bg-slate-500", percent: budget.category_percentages.other || 0 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              href={`/trips/${tripId}`}
              className="text-xs text-brand-400 hover:text-brand-300 font-semibold flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Itinerary
            </Link>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Trip Budget & Cost Breakdown</h1>
          <p className="text-xs text-slate-400 mt-1">
            Calculated dynamically from scheduled itinerary items and logged trip expenses.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => setIsAddExpenseModalOpen(true)}
          className="self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 mr-1" />
          <span>Log Custom Expense</span>
        </Button>
      </div>

      {/* Overview Stat Cards (Mockup Screen 9) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Estimated Cost</span>
          <div className="text-3xl font-black text-emerald-400">${budget.total}</div>
          <span className="text-[11px] text-slate-500">Across all {budget.days} days of the trip</span>
        </div>

        <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Average Spend / Day</span>
          <div className="text-3xl font-black text-brand-300">${budget.average_per_day}</div>
          <span className="text-[11px] text-slate-500">Duration: {budget.days} Days</span>
        </div>

        <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Expenses Logged</span>
          <div className="text-3xl font-black text-accent-400">{expenses.length} Records</div>
          <span className="text-[11px] text-slate-500">Manual bookings and receipts</span>
        </div>
      </div>

      {/* Category Cost Breakdown Progress Bars */}
      <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-slate-800 space-y-6">
        <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
          <PieChart className="w-5 h-5 text-brand-400" />
          <span>Category-Wise Spending Allocation</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categoryItems.map((cat) => {
            const Icon = cat.icon;
            return (
              <div
                key={cat.key}
                className="bg-slate-900/80 rounded-xl p-4 border border-slate-800/80 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className={`p-1.5 rounded-lg ${cat.color}/20 text-white`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-slate-200">{cat.label}</span>
                  </div>
                  <span className="text-sm font-bold text-white">${cat.amount}</span>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                  <div
                    className={`h-full ${cat.color} transition-all duration-500`}
                    style={{ width: `${Math.min(100, Math.max(0, cat.percent))}%` }}
                  />
                </div>
                <span className="text-[10px] text-slate-400 font-semibold block text-right">
                  {cat.percent}% of total budget
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Logged Trip Expenses Table */}
      <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">Custom Trip Expense Records</h3>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsAddExpenseModalOpen(true)}
            className="text-xs"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            <span>Add Expense</span>
          </Button>
        </div>

        {expenses.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 italic">
            No custom expenses logged yet. Click "Log Custom Expense" to record hotel bookings, flight tickets, etc.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {expenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-slate-900/40">
                    <td className="py-3 px-3">
                      <span className="capitalize font-semibold text-slate-300">{exp.category}</span>
                    </td>
                    <td className="py-3 px-3 text-slate-400">{exp.description || "-"}</td>
                    <td className="py-3 px-3 text-slate-400">{exp.expense_date || "-"}</td>
                    <td className="py-3 px-3 text-right font-bold text-emerald-400">${exp.amount}</td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => handleDeleteExpense(exp.id)}
                        className="text-slate-500 hover:text-red-400 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: Add Expense */}
      <Modal
        isOpen={isAddExpenseModalOpen}
        onClose={() => setIsAddExpenseModalOpen(false)}
        title="Record Trip Expense"
      >
        <form onSubmit={handleAddExpense} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Expense Category
            </label>
            <select
              value={expCategory}
              onChange={(e) => setExpCategory(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-brand-500"
            >
              <option value="transport">Transport (Flights, Train, Taxi)</option>
              <option value="accommodation">Accommodation / Hotel</option>
              <option value="food">Food & Dining</option>
              <option value="activities">Activities & Experiences</option>
              <option value="shopping">Shopping & Souvenirs</option>
              <option value="other">Other</option>
            </select>
          </div>

          <Input
            label="Description / Vendor"
            value={expDesc}
            onChange={(e) => setExpDesc(e.target.value)}
            placeholder="E.g. Airbnb Booking in Paris"
            required
          />

          <Input
            label="Amount ($)"
            type="number"
            value={expAmount}
            onChange={(e) => setExpAmount(e.target.value)}
            required
          />

          <Input
            label="Date of Expense"
            type="date"
            value={expDate}
            onChange={(e) => setExpDate(e.target.value)}
          />

          <div className="pt-3 flex justify-end gap-2 border-t border-slate-800">
            <Button type="button" variant="ghost" onClick={() => setIsAddExpenseModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Expense
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
