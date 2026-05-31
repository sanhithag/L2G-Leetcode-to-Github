async function getGitHubUsername(token) {

    const response = await fetch(
        "https://api.github.com/user",
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    if (!response.ok) {

        throw new Error(
            "Failed to fetch GitHub user"
        );

    }

    const user =
        await response.json();

    return user.login;
}

window.addEventListener(
    "load",
    async () => {

        // Load saved token
        const savedToken =
            await chrome.storage.local.get(
                "githubToken"
            );

        const tokenInput =
            document.getElementById(
                "token"
            );

        if (
            tokenInput &&
            savedToken.githubToken
        ) {

            tokenInput.style.display =
                "none";

            const label =
                document.createElement(
                    "p"
                );

            label.textContent =
                "GitHub Connected ";

            tokenInput.parentNode.insertBefore(
                label,
                tokenInput
            );
        }

        // Load problem data
        const result =
            await chrome.storage.local.get(
                "problemData"
            );

        const p =
            result.problemData;

        if (p) {

            const difficulty =
                document.getElementById(
                    "difficulty"
                );

            const filename =
                document.getElementById(
                    "generatedFilename"
                );

            const content =
                document.getElementById(
                    "content"
                );

            if (difficulty) {

                difficulty.value =
                    p.difficulty;
            }

            if (filename) {

                filename.value =
                    p.filename;
            }

            if (content) {

                content.value =
                    p.code;
            }
        }
    }
);

// Save token automatically
const tokenInput =
    document.getElementById(
        "token"
    );

if (tokenInput) {

    tokenInput.addEventListener(
        "change",
        async () => {

            await chrome.storage.local.set({

                githubToken:
                    tokenInput.value

            });

            console.log(
                "GitHub token saved"
            );
        }
    );
}

// Upload handler
// Upload handler
const uploadBtn =
    document.getElementById(
        "uploadBtn"
    );

if (uploadBtn) {

    uploadBtn.addEventListener(
        "click",
        async () => {

            try {

                const token =
                    (
                        await chrome.storage.local.get(
                            "githubToken"
                        )
                    ).githubToken;

                const problem =
                    (
                        await chrome.storage.local.get(
                            "problemData"
                        )
                    ).problemData;

                const repo =
                    document
                        .getElementById(
                            "repo"
                        )
                        ?.value
                        .trim();

                if (!token) {

                    alert(
                        "GitHub token not found."
                    );

                    return;
                }

                if (!repo) {

                    alert(
                        "Enter repository name."
                    );

                    return;
                }

                if (!problem) {

                    alert(
                        "No problem data found."
                    );

                    return;
                }

                if (!problem.code) {

                    alert(
                        "No code found."
                    );

                    return;
                }

                const username =
                    await getGitHubUsername(
                        token
                    );

                console.log(
                    "GitHub User:",
                    username
                );

                const filePath =
                    `LeetCode/${problem.difficulty}/${problem.filename}`;

                const encodedContent =
                    btoa(
                        unescape(
                            encodeURIComponent(
                                problem.code
                            )
                        )
                    );

                /*
                 * Check if file exists
                 */
                let sha = null;

                const existingFile =
                    await fetch(
                        `https://api.github.com/repos/${username}/${repo}/contents/${filePath}`,
                        {
                            headers: {
                                Authorization:
                                    `Bearer ${token}`
                            }
                        }
                    );

                if (
                    existingFile.ok
                ) {

                    const existingData =
                        await existingFile.json();

                    sha =
                        existingData.sha;

                    const overwrite =
                        confirm(
                            `${problem.filename} already exists.\n\nOverwrite it?`
                        );

                    if (!overwrite) {
                        return;
                    }
                }

                /*
                 * Create or Update
                 */
                const response =
                    await fetch(
                        `https://api.github.com/repos/${username}/${repo}/contents/${filePath}`,
                        {
                            method: "PUT",

                            headers: {
                                Authorization:
                                    `Bearer ${token}`,

                                Accept:
                                    "application/vnd.github+json"
                            },

                            body:
                                JSON.stringify({

                                    message:
                                        sha
                                        ? `Update ${problem.filename}`
                                        : `Add ${problem.filename}`,

                                    content:
                                        encodedContent,

                                    ...(sha && {
                                        sha
                                    })

                                })
                        }
                    );

                const data =
                    await response.json();

                console.log(
                    "GitHub Response:",
                    data
                );

                if (!response.ok) {

                    alert(
                        `Upload Failed:\n${data.message}`
                    );

                    return;
                }

                alert(
                    sha
                    ? "File Updated Successfully!"
                    : "File Uploaded Successfully!"
                );

            }
            catch (err) {

                console.error(
                    err
                );

                alert(
                    "Unexpected Upload Error"
                );
            }
        }
    );
}