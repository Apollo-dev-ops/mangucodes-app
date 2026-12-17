# External problem catalog provenance

- Codeforces API introduction: https://codeforces.com/apiHelp — anonymous access to public machine-readable data; one request per two seconds; API returns JSON status/result.
- Codeforces API problemset method: https://codeforces.com/apiHelp/methods — `problemset.problems` returns all problems and supports filtering by tags.
- Codeforces Problem object fields: https://codeforces.com/apiHelp/objects — name, contestId, index, rating, tags and points; problem statistics include solvedCount.
- Live API response checked on 2026-12-11: https://codeforces.com/api/problemset.problems — status OK; 11,565 problems were processed by the importer at check time.
- LeetCode Terms: https://leetcode.com/terms/ — LeetCode defines questions and related material as content, says content is copyrighted, and prohibits crawling/scraping/spidering its service. This project stores only external metadata/links and does not request or reproduce statements, hints, examples, solutions or test cases.
- Candidate third-party catalog inspected but not used as statement source: https://github.com/neenza/leetcode-problems — dataset README lists title, frontend id, slug, difficulty, topics but no repository license was declared on its page; content fields include full statements/examples/solutions. Do not copy those fields.

## LeetCode metadata source selected for import

The dataset card for [kaysss/leetcode-problem-set](https://huggingface.co/datasets/kaysss/leetcode-problem-set) labels the collection MIT and lists 3,511 rows of `frontendQuestionId`, `title`, `titleSlug`, `difficulty`, and `topicTags`, among other metadata. It explicitly describes its contents as information scraped from LeetCode. ManguCodes consumes only those metadata fields and constructs public links as `https://leetcode.com/problems/{titleSlug}/`; it does not store statements, examples, hints, solutions, acceptance rates, or test data. The dataset is a dated snapshot and cannot be represented as every current LeetCode problem. No requests are made to LeetCode to collect data. Its dataset terms and source attribution should be retained in the app documentation.

The Terms of Service at https://leetcode.com/terms/ prohibit crawling, scraping, or spidering the LeetCode service and describe questions and solutions as copyrighted content. The app will not crawl the site or reproduce problem content. The catalog source is a separately published metadata snapshot, which carries an MIT label on its dataset card; the use here is limited to user-approved public titles, categories, and links.

The chosen Hugging Face dataset was downloaded through its published Parquet export API on 2026-12-03: https://huggingface.co/api/datasets/kaysss/leetcode-problem-set/parquet/default/train. The first exported file was 229,489 bytes. A checked-in metadata snapshot and the importer will preserve only the approved fields.
