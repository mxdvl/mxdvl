/** The drawing that fills each dark module of a QR code */
export type Pattern = {
	/** How many units across the drawing is: it is scaled down to fit a module */
	size: number;
	/** Thickness of the lines on screen, in the same units: the laser follows their middle */
	width: number;
	/** SVG path, starting from the top left corner */
	d: string;
};

/** Numbered in the order they were drawn: one and two were solid squares */
export const patterns = {
	three: { size: 2, width: 0.25, d: "M0,1H2 M1,0V2" },

	four: { size: 2, width: 0.25, d: "M0,0L2,2 M0,2L2,0" },

	five: { size: 2, width: 0.25, d: "M0,1H2 M1,0V2 M0,0L2,2 M0,2L2,0" },

	six: {
		size: 2,
		width: 0.125,
		d: "M0,1 A1,1 0,0,0 1,0 A1,1 0,0,0 2,1 H0 A1,1 0,0,1 1,2 V0",
	},

	seven: { size: 1, width: 0.125, d: "M0,0H1L0,1H1Z" },

	eight: {
		size: 8,
		width: 0.75,
		d: [
			"M0,4 H2V5H1V8 H2V6H3V5H3V4 H3V3H1V1H2V2H4V3 H8V2H6V2H5V1H3 L3,0",
			"M6,1H7V2",
			"M8,2V1",
			"M3,8 V7H4V8H5V6H4 V5H4V4H5V5 H6V7H6V8H8 V7H7V6H8V5H7V4 L8,4",
			"M5,4H6",
		].join(" "),
	},

	nine: { size: 3, width: 0.3, d: "M0,1H3 M0,2H3 M1,0V3 M2,0V3 M0,0L3,3 M0,3L3,0" },

	ten: {
		size: 2,
		width: 0.3,
		d: "M0,1H2 M1,0V2 M0,0L2,2 M0,2L2,0 M0.3,1 A0.7,0.7 0,0,0 1.7,1 A0.7,0.7 0,0,0 0.3,1",
	},

	eleven: {
		size: 2,
		width: 0.2,
		d: "M0,0 A1,1 0,0,0 2,0 A1,1 0,0,0 2,2 A1,1 0,0,0 0,2 A1,1 0,0,0 0,0",
	},

	twelve: {
		size: 2,
		width: 0.2,
		d: "M0,0L2,2 M0,2L2,0 M0,0 A1,1 0,0,0 2,0 A1,1 0,0,0 2,2 A1,1 0,0,0 0,2 A1,1 0,0,0 0,0",
	},

	lines: { size: 4, width: 0.2, d: "M0,1H4 M0,3H4 M1,0V4 M3,0V4" },

	spiral: { size: 8, width: 0.2, d: "M7,8 H0 V1 H7 V7 H1 V2 H6 V6 H2 V3 H5 V5 H3 V4 H4" },

	cross: {
		size: 3,
		width: 0.2,
		d: [
			"M1,0 A2,2 0,0,0 3,2 A1,1 0,0,0 2,3 A2,2 0,0,0 0,1 A1,1 0,0,0 1,0",
			"M2,0 A1,1 0,0,0 3,1 A2,2 0,0,0 1,3 A1,1 0,0,0 0,2 A2,2 0,0,0 2,0",
		].join(" "),
	},

	tripleCross: {
		size: 4,
		width: 0.2,
		d: [
			"M1,0 A3,3 0,0,0 4,3 A1,1 0,0,0 3,4 A3,3 0,0,0 0,1 A1,1 0,0,0 1,0",
			"M3,0 A1,1 0,0,0 4,1 A3,3 0,0,0 1,4 A1,1 0,0,0 0,3 A3,3 0,0,0 3,0",
			"M2,0 A2,2 0,0,0 4,2 A2,2 0,0,0 2,4 A2,2 0,0,0 0,2 A2,2 0,0,0 2,0",
		].join(" "),
	},
} as const satisfies Record<string, Pattern>;
