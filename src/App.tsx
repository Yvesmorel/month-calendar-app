import React from "react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  MoreHorizontal,
  Calendar as CalendarIcon,
} from "lucide-react";
import {
  getDayHourlyForMonth,
  getMonthDay,
  millisecondsToHours,
  getHash,
  TaskFeildsType,
  getNewTaskForDropOrPaste,
  useCalendarTaskContext,
  getUniqueId,
  updateOffsetWithDateCalendar,
  updateOffsetWithDateCalendarForMonth,
  useIntersectionObserver,
  checkDuplicates
} from "react-weekly-planning";
import {
  DatePicker,
  Modal,
  Form,
  Input,
  TimePicker,
  Select,
  Button,
  message,
  ConfigProvider,
} from "antd";
import dayjs from "dayjs";
import "antd/dist/reset.css";
import { CalendarTaskContextProvider } from "react-weekly-planning";
import { MonthDay } from "./definition";

interface CalendarEvent {
  id: string;
  title: string;
  time: string;
  colorClass: string;
  onDragStart?: (e: React.DragEvent) => void;
}

const CalendarHeader: React.FC<{
  monthOffset: number;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  onDateChange: (date: dayjs.Dayjs | null) => void;
}> = ({ monthOffset, onPrev, onNext, onToday, onDateChange }) => {
  const currentMonth = dayjs().add(monthOffset, "month").format("MMMM YYYY");

  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 px-4">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-6 flex-col">
          <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tighter capitalize leading-tight">
            {currentMonth}
          </h2>
          <div className="flex items-center gap-3">
            <div className="flex items-center bg-white rounded-2xl border border-gray-100 p-1.5 shadow-sm">
              <button
                onClick={onPrev}
                className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-50 rounded-xl transition-all"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={onToday}
                className="px-4 text-sm font-bold text-gray-700 hover:text-gray-900 whitespace-nowrap"
              >
                Aujourd'hui
              </button>
              <button
                onClick={onNext}
                className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-50 rounded-xl transition-all"
              >
                <ChevronRight size={20} />
              </button>
            </div>
            <DatePicker
              picker="month"
              onChange={onDateChange}
              allowClear={false}
              suffixIcon={<CalendarIcon size={16} className="text-gray-400" />}
              className="h-[46px] rounded-2xl border-gray-100 hover:border-indigo-200 transition-all shadow-sm"
              placeholder="Sélectionner un mois"
              value={dayjs().add(monthOffset, "month")}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const EventPill: React.FC<CalendarEvent> = ({ title, time, colorClass, onDragStart }) => (
  <div
    draggable={!!onDragStart}
    onDragStart={onDragStart}
    className={`p-2.5 mb-1.5 rounded-xl border flex flex-col gap-1 cursor-pointer hover:scale-[102%] transition-all duration-300 shadow-sm hover:shadow-md active:scale-95 active:shadow-inner ${colorClass}`}
  >
    <span className="font-semibold text-xs leading-tight">{title}</span>
    <div className="flex items-center gap-1.5 opacity-80 mt-1">
      <Clock size={10} />
      <span className="text-[10px] font-bold tracking-wide">{time}</span>
    </div>
  </div>
);

const VirtualItem: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const { entry, height } = useIntersectionObserver(ref, {
    rootMargin: "0px",
    threshold: 0,
  });

  const isVisible = !!entry?.isIntersecting;

  return (
    <div
      ref={ref}
      style={{ minHeight: isVisible ? "auto" : `${height}px` }}
    >
      {isVisible ? children : null}
    </div>
  );
};

const CalendarGrid: React.FC<{ monthOffset: number }> = ({ monthOffset }) => {
  const currentMonthDays: MonthDay[] = getMonthDay(monthOffset);
  const currentMonthHourly = getDayHourlyForMonth(monthOffset);
  const { addTask, getTasks, getTask, deleteTask } = useCalendarTaskContext();
  const today = new Date();
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [selectedDayInfo, setSelectedDayInfo] = React.useState<{
    day: Date;
    dayIndex: number;
    start: number;
    end: number;
  } | null>(null);
  const [form] = Form.useForm();

  const handleOpenModal = (dayIndex: number) => {
    const hourlyInfo = currentMonthHourly[dayIndex];
    setSelectedDayInfo({
      day: hourlyInfo.day,
      dayIndex: dayIndex,
      start: hourlyInfo.start,
      end: hourlyInfo.end,
    });

    const startHour = parseFloat(millisecondsToHours(hourlyInfo.start));
    const endHour = parseFloat(millisecondsToHours(hourlyInfo.end));

    form.setFieldsValue({
      timeRange: [
        dayjs().startOf("day").add(startHour, "hour"),
        dayjs().startOf("day").add(endHour, "hour"),
      ],
      color: "bg-blue-50 text-blue-700 border-blue-200/60",
    });

    setIsModalOpen(true);
  };

  const handleDragStart = (e: React.DragEvent, task: TaskFeildsType, hash: string) => {
    sessionStorage.setItem("calendardragtaskId", task.id);
    sessionStorage.setItem("calendardragtaskStart", task.taskStart.toString());
    sessionStorage.setItem("calendardragtaskEnd", task.taskEnd.toString());
    sessionStorage.setItem("calendardragdayIndex", task.dayIndex.toString());
    sessionStorage.setItem("calendardraghash", hash);
  };

  const handleDrop = (e: React.DragEvent, dayIndex: number, hash: string) => {
    e.preventDefault();
    const result = getNewTaskForDropOrPaste(dayIndex, "Projet Nebula", getTask, hash);
    if (result && result.newTask) {
      const tasks = getTasks(hash);
      const isDuplicate = checkDuplicates(
        tasks.filter((t) => t.id !== result.newTask.id),
        result.newTask.taskStart,
        result.newTask.taskEnd,
        "Projet Nebula"
      );

      if (isDuplicate) {
        message.warning("Une tâche existe déjà sur ce créneau horaire.");
        return;
      }

      deleteTask(result.newTask.draghash, result.newTask.id);
      addTask({ ...result.newTask, id: getUniqueId() });
    }
  };

  const handleAddTask = (values: any) => {
    if (!selectedDayInfo) return;

    const { title, timeRange, color } = values;
    const [start, end] = timeRange;
    const dayBasis = dayjs(selectedDayInfo.day).startOf('day');
    const startMs = dayBasis.hour(start.hour()).minute(start.minute()).second(0).millisecond(0).valueOf();
    const endMs = dayBasis.hour(end.hour()).minute(end.minute()).second(0).millisecond(0).valueOf();

    const newTask: TaskFeildsType = {
      id: getUniqueId(),
      taskSummary: title,
      taskStart: startMs,
      taskEnd: endMs,
      taskDate: selectedDayInfo.day,
      taskExpiryDate: dayjs(selectedDayInfo.day).add(1, "day").valueOf() as any,
      groupId: "Projet Nebula",
      dayIndex: selectedDayInfo.dayIndex,
      taskColor: color,
    };

    const dayWeekOffset = updateOffsetWithDateCalendar(selectedDayInfo.day);
    const hash = getHash(dayWeekOffset, "Projet Nebula", selectedDayInfo.dayIndex).day;
    const tasks = getTasks(hash);

    if (checkDuplicates(tasks, startMs, endMs, "Projet Nebula")) {
      message.error("Cette plage horaire est déjà occupée par une autre tâche.");
      return;
    }

    addTask(newTask);
    setIsModalOpen(false);
    form.resetFields();
    message.success("Tâche ajoutée avec succès !");
  };

  const colorOptions = [
    { label: "Bleu", value: "bg-blue-50 text-blue-700 border-blue-200/60" },
    { label: "Violet", value: "bg-purple-50 text-purple-700 border-purple-200/60" },
    { label: "Orange", value: "bg-orange-50 text-orange-700 border-orange-200/60" },
    { label: "Vert", value: "bg-emerald-50 text-emerald-700 border-emerald-200/60" },
    { label: "Gris", value: "bg-gray-100 text-gray-700 border-gray-200/60" },
    { label: "Noir", value: "bg-[#1a1a1a] text-white border-transparent" },
  ];

  return (
    <ConfigProvider theme={{ token: { colorPrimary: "#4f46e5", borderRadius: 12 } }}>
      <div className="flex flex-col h-full bg-white/30 rounded-lg p-5">
        <div className="grid grid-cols-7 flex-1 gap-3">
          {currentMonthDays.map((day) => {
            const isToday = day.dayOfTheMonth === today.getDate() &&
              currentMonthHourly[day.dayOfTheMonth - 1].day.getMonth() === today.getMonth() &&
              currentMonthHourly[day.dayOfTheMonth - 1].day.getFullYear() === today.getFullYear();
            const dayWeekOffset = updateOffsetWithDateCalendar(currentMonthHourly[day.dayOfTheMonth - 1].day);
            const hash = getHash(dayWeekOffset, "Projet Nebula", day.dayOfTheMonth - 1).day;
            const tasks = getTasks(hash);

            return (

              <div
                key={day.dayOfTheMonth}
                onDrop={(e) => handleDrop(e, day.dayOfTheMonth - 1, hash)}
                onDragOver={(e) => e.preventDefault()}
                className={`group relative p-3 min-h-[140px] rounded-3xl transition-all duration-300 border 
                  ${isToday ? "bg-gradient-to-b from-indigo-50 to-white border-indigo-200 shadow-sm ring-4 ring-white"
                    : "bg-white border-gray-100 hover:shadow-md hover:border-gray-200 hover:-translate-y-0.5"}`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div className={`p-2 gap-2 text-sm w-auto h-8 flex items-center justify-center rounded-xl transition-colors
                                   ${isToday ? "bg-indigo-600 text-white shadow-md shadow-indigo-200" : "text-gray-700 group-hover:bg-gray-100"}`}>
                    <span>{day.day}</span>
                    <span className="font-extrabold">{day.dayOfTheMonth}</span>
                  </div>
                  <button
                    onClick={() => handleOpenModal(currentMonthDays.indexOf(day))}
                    className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 rounded-lg transition-all"
                  >
                    <MoreHorizontal size={16} />
                  </button>
                </div>
                <div className="flex flex-col">
                  {tasks.map((task) => {
                    if (task.dayIndex !== day.dayOfTheMonth - 1) return null;
                    return (
                      <VirtualItem key={task.id}>
                        <EventPill
                          id={task.id}
                          title={task.taskSummary || ""}
                          time={`${millisecondsToHours(task.taskStart)} - ${millisecondsToHours(task.taskEnd)}`}
                          colorClass={task.taskColor}
                          onDragStart={(e) => handleDragStart(e, task, hash)}
                        />
                      </VirtualItem>
                    );
                  })}
                </div>
              </div>

            );
          })}
        </div>

        <Modal
          title={
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-sm">
                <Plus size={18} />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold text-gray-900 leading-tight">Nouvelle tâche</span>
                <span className="text-[11px] text-gray-500 font-semibold uppercase tracking-wider mt-0.5">
                  {selectedDayInfo && dayjs(selectedDayInfo.day).format("dddd D MMMM")}
                </span>
              </div>
            </div>
          }
          open={isModalOpen}
          onCancel={() => setIsModalOpen(false)}
          footer={null}
          centered
          width={450}
          className="premium-modal"
        >
          <Form form={form} layout="vertical" onFinish={handleAddTask} className="mt-6">
            <Form.Item
              name="title"
              label={<span className="text-sm font-bold text-gray-700">Titre de la tâche</span>}
              rules={[{ required: true, message: "Veuillez saisir un titre" }]}
            >
              <Input placeholder="Ex: Réunion d'équipe" className="py-2.5 rounded-xl border-gray-200" />
            </Form.Item>
            <Form.Item
              name="timeRange"
              label={<span className="text-sm font-bold text-gray-700">Heure de début et fin</span>}
              rules={[{ required: true, message: "Veuillez sélectionner une plage horaire" }]}
            >
              <TimePicker.RangePicker format="HH:mm" className="w-full py-2.5 rounded-xl border-gray-200" placeholder={["Début", "Fin"]} />
            </Form.Item>
            <Form.Item name="color" label={<span className="text-sm font-bold text-gray-700">Couleur</span>}>
              <Select className="h-11 rounded-xl">
                {colorOptions.map((option) => (
                  <Select.Option key={option.value} value={option.value}>
                    <div className="flex items-center gap-2">
                      <div className={`w-4 h-4 rounded-full border ${option.value}`} />
                      <span>{option.label}</span>
                    </div>
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
            <div className="flex gap-3 mt-8">
              <Button onClick={() => setIsModalOpen(false)} className="flex-1 h-12 rounded-xl text-sm font-bold text-gray-500 border-gray-200 hover:text-gray-900">Annuler</Button>
              <Button type="primary" htmlType="submit" className="flex-1 h-12 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-700 border-none shadow-md shadow-indigo-100">Ajouter la tâche</Button>
            </div>
          </Form>
        </Modal>
      </div>
    </ConfigProvider>
  );
};

export default function App() {
  const [monthOffset, setMonthOffset] = React.useState(0);
  const handlePrevMonth = () => setMonthOffset((prev) => prev - 1);
  const handleNextMonth = () => setMonthOffset((prev) => prev + 1);
  const handleToday = () => setMonthOffset(updateOffsetWithDateCalendarForMonth(new Date()));
  const handleDateChange = (date: dayjs.Dayjs | null) => {
    if (date) setMonthOffset(updateOffsetWithDateCalendarForMonth(date.toDate()));
  };

  return (
    <CalendarTaskContextProvider hashScope="day">
      <div className="min-h-screen bg-[#F8F9FB] flex flex-col font-sans selection:bg-indigo-100 selection:text-indigo-900 relative overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-200/40 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] bg-purple-200/40 rounded-full blur-[100px] pointer-events-none"></div>
        <main className="flex-1 px-8 py-10 max-w-[1600px] mx-auto w-full flex flex-col relative z-0">
          <CalendarHeader monthOffset={monthOffset} onPrev={handlePrevMonth} onNext={handleNextMonth} onToday={handleToday} onDateChange={handleDateChange} />
          <div className="flex-1">
            <CalendarGrid monthOffset={monthOffset} />
          </div>
        </main>
      </div>
    </CalendarTaskContextProvider>
  );
}
