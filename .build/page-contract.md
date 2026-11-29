PAGE CONTRACT

Layout: index.html at the root. Topic and tool pages in pages/ link css/style.css, js/nav.js, js/search-index.js and js/main.js with a ../ prefix. main.js builds the sidebar, search and theme toggle at runtime. Pages must not hard-code a sidebar.

Skeleton (replace PAGE TITLE and the body):

<!DOCTYPE html>
<html lang='en'>
<head>
<meta charset='utf-8'>
<meta name='viewport' content='width=device-width, initial-scale=1'>
<title>PAGE TITLE | CAN Bus Study</title>
<link rel='stylesheet' href='../css/style.css'>
</head>
<body>
<div class='layout'>
<nav id='site-nav' class='sidebar' aria-label='Site navigation'></nav>
<main class='content'>
<article>
<h1>PAGE TITLE</h1>
...sections...
</article>
</main>
</div>
<script src='../js/nav.js'></script>
<script src='../js/search-index.js'></script>
<script src='../js/main.js'></script>
</body>
</html>

Required sections in order, with unique ids per page:
1. <section><h2 id='objectives'>Learning objectives</h2><ul>...</ul></section>, 4 to 7 items.
2. Main explanation: several <section> blocks. Every h2 and h3 has a unique id (for example id='crc-polynomial'). Search links target these ids.
3. Worked examples: at least one with numbers, in <div class='example'> with an h3 and step-by-step arithmetic (formula, substitution, result with units).
4. Diagrams: inline <svg> with viewBox, or ASCII in <pre class='diagram'>. At least one.
5. Code in <pre><code> where the topic calls for it. State the target platform.
6. <section><h2 id='pitfalls'>Common pitfalls</h2><ul>...</ul></section>, at least 4 items.
7. <section><h2 id='self-check'>Self-check quiz</h2> with 3 to 5 <details><summary>Question</summary><p>Answer and justification.</p></details>.
8. <section><h2 id='references'>References</h2><ul>...</ul></section> citing standard numbers and titles. No invented URLs, ISBNs or DOIs.

Links: sibling pages by bare filename. The index is ../index.html. glossary.html, practice.html and references.html by bare filename.

Writing: valid HTML5, all tags closed, escape < > & in text and code. Single quotes for HTML attributes. Plain precise English. Explain mechanisms, edge cases and why rules exist. Say when a value depends on controller or standard version. Hedge anything not in facts.md.
