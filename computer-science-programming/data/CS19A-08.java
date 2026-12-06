//Lucia - 2019 UIL A Packet - Solution
import java.io.*;
import java.util.*;

public class Lucia {
    public static class Node {
        int val;
        Node left, mid, right;
        public Node(int val) {
            this.val = val;
        }

        void insert(int x) {
            if (x < val - 5) {
                if (left == null) {
                    left = new Node(x);
                } else {
                    left.insert(x);
                }
            } else if (x > val + 5) {
                if (right == null) {
                    right = new Node(x);
                } else {
                    right.insert(x);
                }
            } else {
                if (mid == null) {
                    mid = new Node(x);
                } else {
                    mid.insert(x);
                }
            }
        }

        void preOrder() {
            System.out.print(" " + val);
            if (left != null) {
                left.preOrder();
            }
            if (mid != null) {
                mid.preOrder();
            }
            if (right != null) {
                right.preOrder();
            }
        }

        void postOrder() {
            if (left != null) {
                left.postOrder();
            }
            if (mid != null) {
                mid.postOrder();
            }
            if (right != null) {
                right.postOrder();
            }
            System.out.print(" " + val);
        }


    }

    public static void main(String[] args) throws IOException {
        Scanner scan = new Scanner(new File("lucia.dat"));
        int x = scan.nextInt();
        Node root = new Node(x);

        while (scan.hasNextInt()) {
            root.insert(scan.nextInt());
        }

        System.out.print("Preorder:");
        root.preOrder();
        System.out.println();

        System.out.print("Postorder:");
        root.postOrder();
        System.out.println();
    }
}
