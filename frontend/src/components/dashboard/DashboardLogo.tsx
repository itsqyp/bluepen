import { motion } from "framer-motion";
import FaZa from "../../assets/FaZaS.png";

function DashboardLogo() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="relative flex items-center justify-center"
    >
      {/* Outer glow */}
      <div className="absolute h-64 w-64 rounded-full bg-purple-600/15 blur-[70px] md:h-80 md:w-80" />

      {/* Logo border and glow */}
      <motion.div
        animate={{
          boxShadow: [
            "0 0 25px rgba(139,92,246,0.12)",
            "0 0 55px rgba(139,92,246,0.3)",
            "0 0 25px rgba(139,92,246,0.12)",
          ],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="relative flex h-48 w-48 items-center justify-center overflow-hidden rounded-full border border-purple-300/20 bg-[#090b24]/80 p-5 backdrop-blur-xl md:h-64 md:w-64"
      >
        <img src={FaZa} alt="FaZa" className="h-full w-full object-contain" />
      </motion.div>
    </motion.div>
  );
}

export default DashboardLogo;
