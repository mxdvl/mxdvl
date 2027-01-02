<script>
	import Layout from "../components/Layout.svelte";
</script>

<Layout lang="en">
<h1>Max’s profile</h1>

<p>Here’s the part where I talk about myself in the third person:</p>

<blockquote>
	Building resilient & accessible websites since 2007.<br />
	Designing tools & workflows that empower others to build with confidence.<br />
	Transforming complex ideas into functional and elegant products.<br />
	Mentoring colleagues and aspiring developers.
</blockquote>

<p>
	I’m a designer &amp; developer by trade, and I fancy the title of “digital toolmaker”. I am deeply fascinated by
	simplifying the complexities of our world through excellent tools and visualisations that enhance the way we think
	and interact. Having discovered so much from the generous people that shared their craft before me, <a
		href="https://github.com/mxdvl">most of what I build is open-source</a
	> for anyone to peruse.
</p>

<p>Here’s the list of my professional endeavours:</p>

<section id="cv">
	<ul>
		<li>
			<h2>Hometrack</h2>
			<h3>2024-now</h3>
			<p>Senior software engineer & tech lead. More details to come…</p>
		</li>

		<li>
			<h2>The Guardian</h2>
			<h3>2020-2024</h3>
			<p>
				I work on the <a href="https://www.theguardian.com/">TheGuardian.com</a> web platform, as a Senior Software Engineer.
				Starting out on the Commercial Development team, I played a key role in modernising the codebase. 2022 will
				see me joining the Dotcom team which oversees the web platform in its entirety.
			</p>
			<p>
				My main focus has been: modernising JavaScript code, moving from Flow to TypeScript; optimisation of
				vector images <abbr title="Scalable Vector Graphics">(SVG)</abbr>; various visualisations.
			</p>
			<p>
				In the summer of 2021, I did
				<a href="https://www.theguardian.com/info/2021/jun/25/a-day-in-the-life">
					a short interview for the Guardian’s “day in the life of an engineer”</a
				>
			</p>
		</li>

		<li>
			<h2>MXDVL</h2>
			<h3>2010-2020</h3>
			<p>
				With over 10 years of experience building for the web, I have offered services ranging from fully
				managed websites to transitioning away from legacy platforms. In the last 5 years, I have focussed on
				bringing a single source of truth to 2D and 3D visualisation.
			</p>
			<p>
				Designed and built entire websites with news, portfolio and forms. Improved Google PageSpeed Insights by
				40-60 points on average on consultancy projects, meaning all web pages load fast. This was achieved by
				specifying better cache rules, optimising database requests and leveraging distributed CDNs. World
				location mapping and styling with Leaflet. Integrated online payment with Stripe. Developed JSON APIs in
				PHP to expose data to collaborators. Conducted surveys in multiple languages and combined the data into
				live online spreadsheets.
			</p>
		</li>

		<li>
			<h2>Allies and Morrison LLP</h2>
			<h3>2018-2020</h3>
			<p>
				Assuming the role of building information modelling (BIM) lead, I developed internal workflows and tools,
				oversaw data exchange with consultants and advised on technical improvements to the <a
					href="https://www.alliesandmorrison.com">company website</a
				>.
			</p>
			<p>
				Built testing tools for key project metrics using Grasshopper, ranging from sustainability to unit mix.
				Developed solar analysis tools leading to major savings in building envelope performance. Leveraged BIM
				to deliver project documentation on tight deadlines and trained the team throughout, exceeding targets.
				Streamlined internal scheduling systems using automation & PowerQuery.
			</p>
		</li>

		<li>
			<h2>Florian Busch Architects</h2>
			<h3>2016-2018</h3>
			<p>
				Assuming the role of technical lead, I helped define and implement data-driven design within the practice,
				an internal wiki and the <a href="https://www.florianbusch.com">public website</a>.
			</p>
			<p>
				Developed GIS analysis tools for the development of a ski resort in Hokkaido. Produced pictures of an
				alternative 2020 Tokyo Olympic stadium, which were published in The Japan Times and ReThink Tokyo. Built
				complex digital generative and data-driven models. Taught scripting training sessions to fellow
				colleagues and improved workflow.
			</p>
			<p>
				Oversaw the transition of the office server to a faster, more robust and easier to extend infrastructure.
				The new system further allowed partners to access the office server remotely via VPN, a key feature when
				presenting projects to overseas clients. Built custom tools that were critical in winning two major
				projects in Hokkaido. Both relied on expressing complex spatial analysis as simple and rich
				diagrams.
			</p>
		</li>

		<li>
			<h2>Provencher_Roy</h2>
			<h3>2015-2016</h3>
			<p>
				Operated and maintained the laser cutter. Visualisation of point clouds / 3D scans for grade-listed
				building refurbishments
			</p>
		</li>
	</ul>
</section>

<p>
	Prior to full-time employment, I gained a Master’s in Architecture from McGill University in 2015 and a Bachelor of
	Arts in Design at UQÀM in 2011.
</p>
</Layout>

<style>
	ul {
		list-style-type: none;
		padding: var(--grid-double) 0 0;
		margin: 0;
	}

	ul > li {
		width: calc(36 * var(--grid));
		max-width: 100%;
		display: flex;
		justify-content: space-between;
		flex-wrap: wrap;
		position: relative;
		padding: 0 0 calc(3 * var(--grid));
	}

	ul > li::after {
		content: " ";
		width: 100%;
		position: absolute;
		top: 0;
		border-bottom: 2px solid var(--skies);
		bottom: calc(var(--grid-double) - 1px);
	}

	ul > li p {
		width: 100%;
	}
</style>
