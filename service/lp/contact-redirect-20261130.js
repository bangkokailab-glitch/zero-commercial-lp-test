(() => { const target = new URL('contact/', location.href); target.search = location.search; target.hash = location.hash; location.replace(target.href); })();
