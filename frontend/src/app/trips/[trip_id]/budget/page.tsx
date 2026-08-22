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
  Compass,
  Crown,
  Sparkles,
  Users,
  Download,
  Calculator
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
  const [travelerCount, setTravelerCount] = useState(2);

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

  const exportCSV = () => {
    const rows = [
      ["Category", "Description", "Date", "Amount (USD)"],
      ...expenses.map((e) => [e.category, e.description || "", e.expense_date || "", String(e.amount)])
    ];
    const csvContent = "data:text/csv;charset=utf-8," + rows.map((r) => r.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `GlobeTrotter_Trip_${tripId}_Expenses.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading || !budget) {
    return <div className="py-20 text-center text-slate-400 text-xs">Calculating VIP budget & metrics...</div>;
  }

  const splitAmount = travelerCount > 0 ? (budget.total / travelerCount).toFixed(2) : budget.total;

  const categoryItems = [
    { key: "transport", label: "Transport & Transit", amount: budget.transport, icon: Plane, color: "bg-royal-500", textCol: "text-royal-400", percent: budget.category_percentages.transport || 0 },
    { key: "accommodation", label: "Luxury Stays & Hotels", amount: budget.accommodation, icon: Home, color: "bg-gold-500", textCol: "text-gold-400", percent: budget.category_percentages.accommodation || 0 },
    { key: "food", label: "Fine Dining & Food", amount: budget.food, icon: Utensils, color: "bg-accent-500", textCol: "text-accent-400", percent: budget.category_percentages.food || 0 },
    { key: "activities", label: "Tours & Sights", amount: budget.activities, icon: Compass, color: "bg-brand-500", textCol: "text-brand-400", percent: budget.category_percentages.activities || 0 },
    { key: "shopping", label: "Shopping & Souvenirs", amount: budget.shopping, icon: CreditCard, color: "bg-pink-500", textCol: "text-pink-400", percent: budget.category_percentages.shopping || 0 },
    { key: "other", label: "Other / Misc", amount: budget.other, icon: DollarSign, color: "bg-slate-500", textCol: "text-slate-400", percent: budget.category_percentages.other || 0 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-slate-800 pb-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 mb-1">
            <Link
              href={`/trips/${tripId}`}
              className="text-sm text-gold-400 hover:text-gold-300 font-bold flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Itinerary
            </Link>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">Trip Budget & Cost Breakdown</h1>
          <p className="text-sm sm:text-base text-slate-300">
            Calculated dynamically from scheduled itinerary items and logged trip expenses.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <Button
            variant="secondary"
            size="md"
            onClick={exportCSV}
            className="text-sm font-bold py-3 px-4 rounded-2xl shadow-md"
          >
            <Download className="w-4 h-4 mr-2" />
            <span>Export CSV</span>
          </Button>
          <Button
            variant="gold"
            size="md"
            onClick={() => setIsAddExpenseModalOpen(true)}
            className="text-sm font-black py-3 px-5 rounded-2xl shadow-xl shadow-gold-500/20"
          >
            <Plus className="w-5 h-5 mr-1.5" />
            <span>Log Custom Expense</span>
          </Button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
        <div className="glass-card rounded-3xl p-7 border border-white/10 space-y-2 hover:border-gold-500/40 shadow-xl">
          <span className="text-xs font-black uppercase tracking-wider text-slate-400">Total Estimated Cost</span>
          <div className="text-4xl font-black text-gold-400">${budget.total}</div>
          <span className="text-xs text-slate-300 font-medium">Across all {budget.days} days of the trip</span>
        </div>

        <div className="glass-card rounded-3xl p-7 border border-white/10 space-y-2 hover:border-brand-500/40 shadow-xl">
          <span className="text-xs font-black uppercase tracking-wider text-slate-400">Average Spend / Day</span>
          <div className="text-4xl font-black text-brand-300">${budget.average_per_day}</div>
          <span className="text-xs text-slate-300 font-medium">Duration: {budget.days} Days</span>
        </div>

        <div className="glass-card rounded-3xl p-7 border border-white/10 space-y-2 hover:border-royal-500/40 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-slate-400">Cost / Traveler</span>
            <span className="text-xs text-gold-400 font-black px-2.5 py-0.5 rounded-full bg-gold-500/20">{travelerCount} Persons</span>
          </div>
          <div className="text-4xl font-black text-royal-300">${splitAmount}</div>
          <span className="text-xs text-slate-300 font-medium">Even split calculation</span>
        </div>

        <div className="glass-card rounded-3xl p-7 border border-white/10 space-y-2 hover:border-accent-500/40 shadow-xl">
          <span className="text-xs font-black uppercase tracking-wider text-slate-400">Expenses Logged</span>
          <div className="text-4xl font-black text-accent-400">{expenses.length} Records</div>
          <span className="text-xs text-slate-300 font-medium">Manual bookings and receipts</span>
        </div>
      </div>

      {/* Group Cost Splitting Calculator */}
      <div className="glass-panel rounded-3xl p-7 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-2xl">
        <div className="flex items-center space-x-4 text-center sm:text-left">
          <div className="w-12 h-12 rounded-2xl bg-gold-500/20 text-gold-400 flex items-center justify-center font-bold shadow-md">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-base font-black text-white">Group Cost Splitting Simulator</h4>
            <p className="text-sm text-slate-300">Adjust the number of traveling companions to distribute estimated total expenses.</p>
          </div>
        </div>

        <div className="flex items-center space-x-4 shrink-0">
          <button
            onClick={() => setTravelerCount((c) => Math.max(1, c - 1))}
            className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-black text-lg transition-colors shadow-md"
          >
            -
          </button>
          <span className="text-base font-black text-gold-400">{travelerCount} Travelers</span>
          <button
            onClick={() => setTravelerCount((c) => c + 1)}
            className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-black text-lg transition-colors shadow-md"
          >
            +
          </button>
        </div>
      </div>

      {/* Category Cost Breakdown Progress Bars */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/10 space-y-6 shadow-xl">
        <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
          <PieChart className="w-5 h-5 text-gold-400" />
          <span>Category-Wise Spending Allocation</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categoryItems.map((cat) => {
            const Icon = cat.icon;
            return (
              <div
                key={cat.key}
                className="bg-slate-900/85 rounded-2xl p-4.5 border border-white/10 space-y-3 hover:border-slate-700 transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2.5">
                    <div className={`p-2 rounded-xl ${cat.color}/20 text-white`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-slate-200">{cat.label}</span>
                  </div>
                  <span className="text-sm font-black text-white">${cat.amount}</span>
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
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/10 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">Custom Trip Expense Records</h3>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsAddExpenseModalOpen(true)}
            className="text-xs font-bold"
          >
            <Plus className="w-3.5 h-3.5 mr-1 text-gold-400" />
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
                  <th className="py-3 px-3.5">Category</th>
                  <th className="py-3 px-3.5">Description</th>
                  <th className="py-3 px-3.5">Date</th>
                  <th className="py-3 px-3.5 text-right">Amount</th>
                  <th className="py-3 px-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {expenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-slate-900/50 transition-colors">
                    <td className="py-3.5 px-3.5">
                      <span className="capitalize font-bold text-slate-200">{exp.category}</span>
                    </td>
                    <td className="py-3.5 px-3.5 text-slate-300">{exp.description || "-"}</td>
                    <td className="py-3.5 px-3.5 text-slate-400">{exp.expense_date || "-"}</td>
                    <td className="py-3.5 px-3.5 text-right font-black text-gold-400">${exp.amount}</td>
                    <td className="py-3.5 px-3.5 text-right">
                      <button
                        onClick={() => handleDeleteExpense(exp.id)}
                        className="text-slate-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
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
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500"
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
            <Button type="submit" variant="gold">
              Save Expense
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
