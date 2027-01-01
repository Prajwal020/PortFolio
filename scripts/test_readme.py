import unittest
from readme import extract


class MetadataTests(unittest.TestCase):
    def test_overview_and_badges(self):
        result=extract("""# Sample
[![Build](https://img.shields.io/badge/test)](https://example.com)
[Live demo](https://example.com)
## Overview
A **fast** way to plan trips with [friends](https://example.com).
## Tech Stack
- Frontend: React, TypeScript
- Backend: Node.js, PostgreSQL
## Roadmap
Add Redis.
""")
        self.assertEqual(result["intro"],"A fast way to plan trips with friends.")
        self.assertEqual(result["tags"],["React","TypeScript","Node.js","PostgreSQL"])
        self.assertTrue(result["explicitStack"])

    def test_priority(self):
        result=extract("# Tool\n\nA helper for converting files from Python projects.\n\n**Built with:** Rust, Tauri, SQLite")
        self.assertEqual(result["tags"],["Rust","Tauri","SQLite"])
        self.assertTrue(result["explicitStack"])

    def test_architecture(self):
        result=extract("# Art\n\nGrow a botanical illustration from your words.\n\n## Architecture\nUses Canvas 2D or SVG. IndexedDB stores drafts.")
        self.assertEqual(result["tags"],["Canvas 2D","SVG","IndexedDB"])
        self.assertFalse(result["explicitStack"])

    def test_stack_table(self):
        result=extract("## Tech Stack\n\n| Layer | Technology |\n|---|---|\n| Frontend | Vue.js |\n| Backend | FastAPI |")
        self.assertEqual(result["tags"],["Vue.js","FastAPI"])
        self.assertTrue(result["explicitStack"])

    def test_stack_table_headers_and_categories(self):
        area_table=extract("## Tech Stack\n\n| Area | Tool |\n|---|---|\n| UI | HTMX |\n| DB | DuckDB |")
        self.assertEqual(area_table["tags"],["HTMX","DuckDB"])
        self.assertTrue(area_table["explicitStack"])
        tech_first=extract("## Tech Stack\n\n| Tech | Purpose |\n|---|---|\n| React | UI library |\n| FastAPI | REST API |")
        self.assertEqual(tech_first["tags"],["React","FastAPI"])
        self.assertTrue(tech_first["explicitStack"])

    def test_prose_stack_words_not_explicit(self):
        result=extract("# App\n\nA cool card organizer.\n\n## Features\n- Stack cards cleanly, Drag, Drop\n- Dependencies stay minimal, Fast, Local")
        self.assertEqual(result["tags"],[])
        self.assertFalse(result["explicitStack"])

    def test_prose_only_not_explicit_stack(self):
        result=extract("# Garden\n\nGrows flowers with JavaScript in your browser.")
        self.assertEqual(result["tags"],["JavaScript"])
        self.assertFalse(result["explicitStack"])

    def test_noise(self):
        result=extract("# Site\n\n<!-- Python -->\n\n## Colors\n| Velvet Ruby | Azure Mist |\n\n```sh\nnpm install react\n```\n\n~~~sh\nnpm install vue\n~~~\n\n```py\nimport flask")
        self.assertEqual(result,dict(intro="",detail="",tags=[],explicitStack=False))

    def test_explicit_substring_ordering(self):
        result=extract("## Tech Stack\nBuildTool, Tool, Alpha")
        self.assertEqual(result["tags"],["BuildTool","Tool","Alpha"])

    def test_limits(self):
        result=extract("An interactive gallery for drawing names, alongside "+"many features "*50)
        self.assertEqual(result["intro"],"An interactive gallery for drawing names.")
        self.assertLessEqual(len(result["detail"]),440)

    def test_features(self):
        result=extract("A tool for creating digital greeting cards.\n\n## Features\n- Export your greeting as a PDF file.")
        self.assertIn("Export",result["detail"])


if __name__=="__main__":
    unittest.main()
