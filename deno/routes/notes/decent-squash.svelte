<script>
	import Note from "../../components/Note.svelte";
</script>

<Note title="Decent Squash" date="2026-12-24" lang="en">
	<p>
		Although I’m a Brit now and have therefore taken on a liking to the exquisite beverage concoction colloquially known as
		“squash,” this note is more about version control etiquette.
	</p>

	<p>
		The default branch is the record of all the decisions that were made, and other branches are where we test
		alternatives. Once the experimentation is complete, it should turn into an atomic change on the main branch.
		Apparently fashions come back around, and some are adopting trunk development where each change is committed
		directly to the default branch. I’m not quite there yet and still believe the pull request is an amazing place to
		embrace the collaborative nature of git: figure out how to best do something and get it reviewed before it goes
		live. What should remain in the core history is the part of the decision that cannot be captured by the diff itself,
		but without the granular steps to make it atomic, hence why I favour squash &amp; merge with title &amp; description
		on all my repositories. This approach works especially well combined with forge features like stacked branches, where
		larger features can be split into their individual/atomic components and merged independently.
	</p>

	<p>
		I don’t quite know what the shape of the thing I’m trying to do is until I’ve started actually shaping it, so
		keeping individual commits is both too granular and too confusing when reading back commits. For versioned code,
		what matters most is understanding why it made its way there, and that’s rarely easy to tell from the code itself.
		Comments might explain how a code is meant to work and guide future travellers, but the commit’s message is ideal
		for capturing the context and environment surrounding its creation. Here’s a rough guide of how I structure my
		templates:
	</p>

	<dl>
		<dt>Why do this?</dt>
		<dd>
			Explain the expected outcomes, the reasoning. Useful to link to other documents, such as a ticket tracking tool,
			but aim to capture enough so it’s possible to understand without relying on another document or network call.
		</dd>

		<dt>What shows it works?</dt>
		<dd>
			Screenshots, test coverage, mathematical proof, anything that helps demonstrate what the code itself achieves.
		</dd>

		<dt>How to interpret the diff?</dt>
		<dd>
			High-level diagrams, pointers to which file to start from, summary of very large changes, explanation of
			tradeoffs or alternatives discarded.
		</dd>
	</dl>

	<p>
		The more you ensure that all this information is captured per commit, the more useful <code>git blame</code>
		becomes! But that’s <a href="https://tekin.co.uk/2019/02/a-talk-about-revision-histories">been covered before</a>.
	</p>
</Note>

<style>
	dl {
		margin: 0;
		padding: var(--grid) 0;
	}

	dt {
		font-weight: 600;
	}

	dd {
		margin: 0;
		padding-left: var(--grid-x);
	}

	dd:not(:last-child) {
		padding-bottom: var(--grid);
	}
</style>
