import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, router } from "@inertiajs/react";
import { useState, useEffect } from "react";
import axios from "axios";
import Notification from "@/Components/Notification";
import StatusToggle from "../Driver/Partials/StatusToggle";
import Modal from "@/Components/Modal";
import InputLabel from "@/Components/InputLabel";
import TextInput from "@/Components/TextInput";
import PrimaryButton from "@/Components/PrimaryButton";
import SecondaryButton from "@/Components/SecondaryButton";

const SeatGrid = ({ capacity, bookedSeats }) => {
    const rows = 10;
    const aisleIndex = 2; // 0-based index for the gap (between column 1 and 2)

    return (
        <div className="bg-gray-50/50 p-6 rounded-[2.5rem] border-2 border-dashed border-gray-200">
            <div className="max-w-[280px] mx-auto">
                <div className="flex justify-between items-center mb-8 pb-4 border-b border-gray-200">
                    <div className="bg-gray-800 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest">
                        Driver
                    </div>
                    <div className="w-12 h-6 bg-gray-200 rounded-t-full relative overflow-hidden">
                        <div className="absolute inset-x-0 bottom-0 h-2 bg-gray-300"></div>
                    </div>
                </div>

                {/* 10 Rows of 2+2 */}
                <div className="grid grid-cols-5 gap-2 mb-3">
                    {Array.from({ length: rows }).map((_, rowIndex) => {
                        return [0, 1, 2, 3, 4].map((colIndex) => {
                            if (colIndex === aisleIndex) {
                                return (
                                    <div
                                        key={`aisle-${rowIndex}`}
                                        className="w-4"
                                    />
                                );
                            }

                            // Calculate seat number:
                            // columns are 0,1 (left) and 3,4 (right)
                            const seatNum =
                                rowIndex * 4 +
                                (colIndex < aisleIndex
                                    ? colIndex + 1
                                    : colIndex);
                            const isBooked = bookedSeats.includes(seatNum);

                            return (
                                <div
                                    key={`seat-${seatNum}`}
                                    className={`h-9 w-full rounded-lg flex items-center justify-center text-[10px] font-black transition-all
                                        ${isBooked ? "bg-indigo-600 text-white shadow-lg scale-105" : "bg-white text-gray-300 border border-gray-100"}`}
                                >
                                    {seatNum}
                                </div>
                            );
                        });
                    })}
                </div>

                {/* Back Row (5 seats) */}
                <div className="grid grid-cols-5 gap-2">
                    {[41, 42, 43, 44, 45].map((seatNum) => {
                        const isBooked = bookedSeats.includes(seatNum);
                        return (
                            <div
                                key={`seat-${seatNum}`}
                                className={`h-9 w-full rounded-lg flex items-center justify-center text-[10px] font-black transition-all
                                    ${isBooked ? "bg-indigo-600 text-white shadow-lg scale-105" : "bg-white text-gray-300 border border-gray-100"}`}
                            >
                                {seatNum}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default function OperatorDashboard({ auth, bus, ride_bookings }) {
    const [isEditing, setIsEditing] = useState(false);
    const [availForm, setAvailForm] = useState({
        current_location: bus?.current_location || "Not Set",
        serviceable_destinations:
            bus?.serviceable_destinations?.join(", ") || "",
        available_date: bus?.available_date
            ? new Date(bus.available_date).toISOString().split("T")[0]
            : new Date().toISOString().split("T")[0],
    });
    const [notification, setNotification] = useState({
        show: false,
        type: "success",
        message: "",
    });

    useEffect(() => {
        if (bus) {
            setAvailForm({
                current_location: bus.current_location || "Not Set",
                serviceable_destinations:
                    bus.serviceable_destinations?.join(", ") || "",
                available_date: bus.available_date
                    ? new Date(bus.available_date).toISOString().split("T")[0]
                    : new Date().toISOString().split("T")[0],
            });
        }
    }, [bus]);

    const notify = (message, type = "success") => {
        setNotification({ show: true, type, message });
        if (type !== "error") {
            setTimeout(
                () => setNotification((prev) => ({ ...prev, show: false })),
                5000,
            );
        }
    };

    const handleTripAction = (action) => {
        router.post(
            `/api/rides/bus/${action}`,
            {},
            {
                onSuccess: () =>
                    notify(
                        action === "start"
                            ? "Trip Started! GPS is live."
                            : "Trip Completed! Payout processed.",
                    ),
                onError: () => notify("Action failed", "error"),
            },
        );
    };

    const toggleOnlineStatus = () => {
        if (!bus) return;
        if (bus.status === "started") {
            notify("Cannot change status while trip is in progress!", "error");
            return;
        }
        const newStatus = bus.status === "offline" ? "active" : "offline";
        axios
            .post("/api/dashboard/availability", {
                ...availForm,
                serviceable_destinations: availForm.serviceable_destinations
                    .split(",")
                    .map((s) => s.trim())
                    .filter((s) => s !== ""),
                status: newStatus,
            })
            .then(() => {
                notify(`Vehicle is now ${newStatus}`);
                router.reload();
            })
            .catch((err) => {
                notify(
                    "Failed to update status: " +
                        (err.response?.data?.message || "Check your fields"),
                    "error",
                );
            });
    };

    const updateAvailability = (e) => {
        e.preventDefault();
        axios
            .post("/api/dashboard/availability", {
                ...availForm,
                serviceable_destinations: availForm.serviceable_destinations
                    .split(",")
                    .map((s) => s.trim())
                    .filter((s) => s !== ""),
                status: bus.status,
            })
            .then(() => {
                notify("Availability updated successfully!");
                setIsEditing(false);
                router.reload();
            })
            .catch((err) => {
                notify(
                    "Failed to update: " +
                        (err.response?.data?.message || "Check your fields"),
                    "error",
                );
            });
    };

    const bookedSeatNumbers = ride_bookings
        .filter((rb) => rb.status === "booked")
        .map((rb) => parseInt(rb.seat_number));

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Operator Command Center
                </h2>
            }
        >
            <Head title="Operator Console" />

            <Notification
                show={notification.show}
                type={notification.type}
                message={notification.message}
                onClose={() =>
                    setNotification({ ...notification, show: false })
                }
            />

            <div className="py-8 px-4 sm:px-0">
                <div className="max-w-5xl mx-auto space-y-6">
                    {/* Stats Bar */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-orange-600 p-6 rounded-3xl shadow-xl text-white border-b-4 border-orange-700">
                            <p className="text-orange-100 text-[10px] font-black uppercase tracking-widest mb-1">
                                Total Earnings
                            </p>
                            <p className="text-3xl font-black">
                                ₹
                                {new Intl.NumberFormat().format(
                                    auth.user.wallet_balance,
                                )}
                            </p>
                        </div>
                        <div className="md:col-span-2">
                            <StatusToggle
                                status={bus?.status || "offline"}
                                onToggle={toggleOnlineStatus}
                                label="Bus Availability"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Main Console */}
                        <div className="lg:col-span-2 space-y-6">
                            <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-gray-100">
                                <div className="flex justify-between items-start mb-8">
                                    <div>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
                                            Active Vehicle
                                        </p>
                                        <h3 className="text-3xl font-black text-gray-900">
                                            {bus?.bus_number}
                                        </h3>
                                        <div className="flex items-center space-x-2">
                                            <p className="text-sm text-indigo-600 font-bold uppercase">
                                                {bus?.model}
                                            </p>
                                            <button
                                                onClick={() =>
                                                    setIsEditing(true)
                                                }
                                                className="text-[10px] bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full font-black uppercase hover:bg-indigo-100"
                                            >
                                                Edit Availability
                                            </button>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] font-black text-gray-400 uppercase">
                                            Occupancy
                                        </p>
                                        <p className="text-3xl font-black text-indigo-900">
                                            {Math.round(
                                                (bookedSeatNumbers.length /
                                                    bus?.capacity) *
                                                    100,
                                            )}
                                            %
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    {bus?.status === "active" ? (
                                        <button
                                            onClick={() =>
                                                handleTripAction("start")
                                            }
                                            className="w-full bg-indigo-600 text-white py-6 rounded-[2rem] font-black text-xl hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition transform active:scale-[0.98] flex items-center justify-center"
                                        >
                                            🚀 START BOARDING
                                        </button>
                                    ) : bus?.status === "started" ? (
                                        <button
                                            onClick={() =>
                                                handleTripAction("end")
                                            }
                                            className="w-full bg-red-600 text-white py-6 rounded-[2rem] font-black text-xl hover:bg-red-700 shadow-xl shadow-red-100 transition transform active:scale-[0.98] flex items-center justify-center animate-pulse"
                                        >
                                            🏁 END JOURNEY
                                        </button>
                                    ) : (
                                        <div className="p-8 bg-gray-50 rounded-[2rem] text-center text-gray-400 font-black uppercase text-xs tracking-widest">
                                            Go Online to Start Operations
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Passenger Manifest */}
                            <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-gray-100">
                                <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-6 flex items-center">
                                    <span className="bg-green-100 p-2 rounded-xl mr-3 text-lg">
                                        👥
                                    </span>
                                    Passenger Manifest
                                </h3>
                                <div className="space-y-4">
                                    {ride_bookings.map((rb) => (
                                        <div
                                            key={rb.id}
                                            className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100"
                                        >
                                            <div className="flex items-center space-x-4">
                                                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center font-black text-indigo-600 shadow-sm border border-indigo-50">
                                                    {rb.seat_number}
                                                </div>
                                                <div>
                                                    <p className="font-black text-gray-800 text-sm leading-none mb-1">
                                                        {rb.booking.user.name}
                                                    </p>
                                                    <p className="text-[10px] text-gray-400 font-bold uppercase">
                                                        {rb.schedule?.route
                                                            .name ||
                                                            "On-Demand"}
                                                    </p>
                                                </div>
                                            </div>
                                            <div
                                                className={`px-3 py-1 rounded-full text-[8px] font-black uppercase ${rb.status === "booked" ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-500"}`}
                                            >
                                                {rb.status}
                                            </div>
                                        </div>
                                    ))}
                                    {ride_bookings.length === 0 && (
                                        <p className="text-center py-10 text-gray-300 font-medium italic">
                                            No passengers checked in yet.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Visualization Sidebar */}
                        <div className="space-y-6">
                            <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-gray-100">
                                <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-6">
                                    Live Seat Map
                                </h3>
                                <SeatGrid
                                    capacity={bus?.capacity}
                                    bookedSeats={bookedSeatNumbers}
                                />
                            </div>

                            <div className="bg-indigo-900 p-8 rounded-[3rem] text-white shadow-xl">
                                <h4 className="text-xs font-black text-indigo-300 uppercase tracking-[0.2em] mb-4">
                                    Operations Tip
                                </h4>
                                <p className="text-sm font-medium leading-relaxed opacity-90">
                                    "Starting Boarding" will enable real-time
                                    GPS for all your passengers and lock any new
                                    bookings for this specific cycle.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Availability Modal */}
            <Modal show={isEditing} onClose={() => setIsEditing(false)}>
                <form onSubmit={updateAvailability} className="p-8">
                    <h2 className="text-2xl font-black text-gray-900 mb-6 uppercase tracking-tight">
                        Edit Availability
                    </h2>

                    <div className="space-y-6">
                        <div>
                            <InputLabel
                                htmlFor="current_location"
                                value="Current Location"
                            />
                            <TextInput
                                id="current_location"
                                className="mt-1 block w-full"
                                value={availForm.current_location}
                                onChange={(e) =>
                                    setAvailForm({
                                        ...availForm,
                                        current_location: e.target.value,
                                    })
                                }
                                required
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="serviceable_destinations"
                                value="Serviceable Destinations (comma separated)"
                            />
                            <TextInput
                                id="serviceable_destinations"
                                className="mt-1 block w-full"
                                value={availForm.serviceable_destinations}
                                onChange={(e) =>
                                    setAvailForm({
                                        ...availForm,
                                        serviceable_destinations:
                                            e.target.value,
                                    })
                                }
                                placeholder="e.g. Bangalore, Mysore, Chennai"
                                required
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="available_date"
                                value="Available Date"
                            />
                            <TextInput
                                id="available_date"
                                type="date"
                                className="mt-1 block w-full"
                                value={availForm.available_date}
                                onChange={(e) =>
                                    setAvailForm({
                                        ...availForm,
                                        available_date: e.target.value,
                                    })
                                }
                                required
                            />
                        </div>
                    </div>

                    <div className="mt-8 flex justify-end space-x-3">
                        <SecondaryButton onClick={() => setIsEditing(false)}>
                            Cancel
                        </SecondaryButton>
                        <PrimaryButton type="submit">
                            Save Changes
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
