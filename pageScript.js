(function () {

    function sendCode() {

        try {

            if (
                typeof monaco === "undefined"
            ) {
                setTimeout(
                    sendCode,
                    1000
                );
                return;
            }

            const models =
                monaco.editor.getModels();

            if (
                !models ||
                models.length === 0
            ) {

                setTimeout(
                    sendCode,
                    1000
                );

                return;
            }

            const largestModel =
                models.reduce(
                    (a, b) =>
                        a.getValue().length >
                        b.getValue().length
                            ? a
                            : b
                );

            const code =
                largestModel.getValue();

            window.postMessage({
                type: "LEETCODE_CODE",
                code
            });

            console.log(
                "PAGE SCRIPT CODE LENGTH:",
                code.length
            );

        }
        catch (err) {

            console.error(err);

            setTimeout(
                sendCode,
                1000
            );
        }
    }

    sendCode();

})();