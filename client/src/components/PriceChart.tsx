import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const data = [
  { day: "Mon", price: 1000 },
  { day: "Tue", price: 1200 },
  { day: "Wed", price: 1400 },
  { day: "Thu", price: 1100 },
];

export default function PriceChart() {
  return (
    <LineChart width={500} height={300} data={data}>
      <XAxis dataKey="day" />
      <YAxis />
      <Tooltip />
      <CartesianGrid stroke="#ccc" />
      <Line type="monotone" dataKey="price" />
    </LineChart>
  );
}